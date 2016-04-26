'use strict';

angular.module('kishoreWebApp')
  .controller('NavbarCtrl', function ($scope, $location) {
    $scope.menu = [{
      'title': 'Home',
      'link': '/'
    }];

    $scope.isCollapsed = true;

    // handle dashboard button
    $scope.showDB = false;

    if ($location.path().length > 1) {
      $scope.showDB = true;
    }

    $scope.isActive = function(route) {
      return route === $location.path();
    };
  });
