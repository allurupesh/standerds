'use strict';

describe('Directive: node', function () {

  // load the directive's module and view
  beforeEach(module('kishoreWebApp'));
  beforeEach(module('app/directives/node/node.html'));

  var element, scope;

  beforeEach(inject(function ($rootScope) {
    scope = $rootScope.$new();
  }));

  it('should make hidden element visible', inject(function ($compile) {
    element = angular.element('<node></node>');
    element = $compile(element)(scope);
    scope.$apply();
    expect(element.text()).toBe('this is the node directive');
  }));
});