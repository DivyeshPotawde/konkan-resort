'use strict';

/** Route table: method + exact path -> controller action. */
function buildRoutes({ submission, admin }) {
  return [
    { method: 'POST', path: '/api/enquiries', handler: submission.create },
    { method: 'GET', path: '/api/enquiries', handler: submission.list },
    { method: 'GET', path: '/admin', handler: admin.show }
  ];
}

module.exports = { buildRoutes };
