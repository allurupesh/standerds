'use strict';

angular.module('kishoreWebApp')
  .directive('signUp', function (Auth, $location, dialogs) {
    return {
      templateUrl: 'app/directives/sign-up/sign-up.html',
      restrict: 'E',
      link: function (scope, element, attrs) {
        scope.user = {};
        scope.errors = {};

        scope.showTermsAndConditions = function(){
          dialogs.notify("Terms and Conditions", "The application is intended to only serve as a quick, supplementary, and referencing search tool for standards. This is for individuals who are competent to evaluate the significance and limitations of the application and take fully responsibility for actions resulting from its use. Standerds, LLC makes no statement to the accuracy of the search results produced. In layman terms: \"Use at your own risk and Standerds, LLC is not liable for anything\"")
        }

        scope.register = function(form) {
          scope.submitted = true;

          //if(scope.user.confirmPassword != scope.user.password)
          //{
          //  form.confirmPassword.$error.match = "NO MATCH"
          //}

          if(form.$valid/* && scope.termsAndConditionsAgreed && scope.user.name && scope.user.confirmPassword == scope.user.password*/) {
            console.log(scope.user.name)
            Auth.createUser({
              name: scope.user.name,
              email: scope.user.email,
              password: scope.user.password
            })
              .then( function() {
                // Account created, redirect to home
                $location.path('/');
              })
              .catch( function(err) {
                err = err.data;
                scope.errors = {};

                // Update validity of form fields that match the mongoose errors
                angular.forEach(err.errors, function(error, field) {
                  form[field].$setValidity('mongoose', false);
                  scope.errors[field] = error.message;
                });
              });
          }
        };
      }
    };
  });
