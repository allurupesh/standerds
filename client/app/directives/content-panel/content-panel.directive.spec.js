'use strict';

describe('Directive: contentPanel', function () {

  // load the directive's module and view
  beforeEach(module('kishoreWebApp'));
  beforeEach(module('app/directives/content-panel/content-panel.html'));

  var element, scope;

  beforeEach(inject(function ($rootScope) {
    scope = $rootScope.$new();
  }));

  it('should make hidden element visible', inject(function ($compile) {
    element = angular.element('<content-panel></content-panel>');
    element = $compile(element)(scope);
    scope.$apply();
    expect(element.text()).toBe('this is the contentPanel directive');
  }));
});