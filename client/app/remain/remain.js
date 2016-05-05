'use strict';

angular.module('kishoreWebApp')
  .config(function ($stateProvider) {
    $stateProvider
      .state('remain', {
        url: '/remain',
        templateUrl: 'app/remain/remain.html',
        controller: 'RemainCtrl',
        params : { id : null }
      });
  });
