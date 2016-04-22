'use strict';

angular.module('kishoreWebApp')
  .directive('signIn', ["Auth", "$location", function (Auth, $location) {
    return {
      templateUrl: 'app/directives/sign-in/sign-in.html',
      restrict: 'E',
      link: function (scope, element, attrs) {
        scope.user = {};
        scope.errors = {};

        scope.login = function(form) {
          scope.submitted = true;

          if(form.$valid) {
            Auth.login({
              email: scope.user.email,
              password: scope.user.password
            })
              .then( function() {
                // Logged in, redirect to main
                $location.path('/main');
              })
              .catch( function(err) {
                scope.errors.other = err.message;
              });
          }
        };
      }
    };
  }]);
