'use strict';

describe('Controller: RemainCtrl', function () {

  // load the controller's module
  beforeEach(module('kishoreWebApp'));

  var RemainCtrl,
      scope,
      $httpBackend;

  // Initialize the controller and a mock scope
  beforeEach(inject(function (_$httpBackend_, $controller, $rootScope) {
    $httpBackend = _$httpBackend_;

    scope = $rootScope.$new();
    RemainCtrl = $controller('RemainCtrl', {
      $scope: scope
    });
  }));
});
