const historialRepository = require('../repositories/historiales');
const auditRepository = require('../repositories/auditoria');
const Historial = require('../models/Historial');

const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
const RESOURCE_INFO = {
  '/productos': { article: 'el', label: 'producto' },
  '/categorias': { article: 'la', label: 'categoría' },
  '/clientes': { article: 'el', label: 'cliente' },
  '/alquileres': { article: 'el', label: 'alquiler' },
  '/multas': { article: 'la', label: 'multa' },
  '/ventas': { article: 'la', label: 'venta' },
};

function getResourceInfo(req) {
  if (req.baseUrl === '/alquileres' && req.path.includes('/devoluciones')) {
    return { article: 'la', label: 'devolución' };
  }
  return RESOURCE_INFO[req.baseUrl] || { article: 'el', label: 'registro' };
}

function getActionName(method) {
  if (method === 'POST') return 'Creó';
  if (method === 'DELETE') return 'Eliminó';
  return 'Editó';
}

function getNameFromValue(value) {
  if (!value || typeof value !== 'object') return null;
  if (typeof value.nombre === 'string' && value.nombre.trim()) return value.nombre.trim();
  if (typeof value.producto?.nombre === 'string' && value.producto.nombre.trim()) {
    return value.producto.nombre.trim();
  }
  return null;
}

async function resolveEntityName(req) {
  const bodyName = getNameFromValue(req.body);
  if (bodyName) return bodyName;

  if (req.baseUrl === '/ventas') {
    return auditRepository.findProductName(req.body?.id_producto);
  }

  if (req.baseUrl === '/alquileres') {
    if (req.path.includes('/devoluciones')) {
      return auditRepository.findNameById('/alquileres', req.params.id);
    }
    return auditRepository.findProductName(req.body?.id_producto);
  }

  if (req.baseUrl === '/multas') {
    return auditRepository.findProductNameByRental(req.body?.id_alquiler);
  }

  return auditRepository.findNameById(req.baseUrl, req.params.id);
}

function buildDescription(req, responseBody, entityName) {
  const resourceInfo = getResourceInfo(req);
  const name = entityName || getNameFromValue(responseBody);
  const target = name
    ? `${resourceInfo.article} ${resourceInfo.label} ${name}`
    : `${resourceInfo.label}${req.params.id ? ` #${req.params.id}` : ''}`;
  return `${getActionName(req.method)} ${target}`;
}

async function auditarEscriturasEmpleado(req, res, next) {
  if (req.user?.rol === 'EMPLEADO' && WRITE_METHODS.has(req.method)) {
    let responseBody;
    let entityName = null;
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      responseBody = body;
      return originalJson(body);
    };

    try {
      entityName = await resolveEntityName(req);
    } catch (error) {
      console.error('Error al resolver nombre para historial:', error);
    }

    res.once('finish', () => {
      if (res.statusCode < 200 || res.statusCode >= 300) return;

      const historial = new Historial({
        id_usuario: req.user.id_usuario,
        descripcion: buildDescription(req, responseBody, entityName),
      });

      historialRepository.create(historial).catch((error) => {
        console.error('Error al registrar historial de empleado:', error);
      });
    });
  }

  return next();
}

module.exports = auditarEscriturasEmpleado;
