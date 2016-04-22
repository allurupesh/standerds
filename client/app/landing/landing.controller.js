'use strict';

angular.module('kishoreWebApp')
  .controller('LandingCtrl', function ($scope, Auth) {
    $scope.isLoggedIn = Auth.isLoggedIn;
    $scope.isAdmin = Auth.isAdmin;
    $scope.loginSelected = false
  });
