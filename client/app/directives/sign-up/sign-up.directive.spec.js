'use strict';

describe('Directive: signUp', function () {

  // load the directive's module and view
  beforeEach(module('kishoreWebApp'));
  beforeEach(module('app/directives/sign-up/sign-up.html'));

  var element, scope;

  beforeEach(inject(function ($rootScope) {
    scope = $rootScope.$new();
  }));

  it('should make hidden element visible', inject(function ($compile) {
    element = angular.element('<sign-up></sign-up>');
    element = $compile(element)(scope);
    scope.$apply();
    expect(element.text()).toBe('this is the signUp directive');
  }));
});