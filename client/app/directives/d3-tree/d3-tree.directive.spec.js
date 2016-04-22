'use strict';

describe('Directive: d3Tree', function () {

  // load the directive's module and view
  beforeEach(module('kishoreWebApp'));
  beforeEach(module('app/directives/d3-tree/d3-tree.html'));

  var element, scope;

  beforeEach(inject(function ($rootScope) {
    scope = $rootScope.$new();
  }));

  it('should make hidden element visible', inject(function ($compile) {
    element = angular.element('<d3-tree></d3-tree>');
    element = $compile(element)(scope);
    scope.$apply();
    expect(element.text()).toBe('this is the d3Tree directive');
  }));
});