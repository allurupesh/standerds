'use strict';

angular.module('kishoreWebApp')
  .controller('textInputDialogCtrl',function($scope, $modalInstance, data){
  $scope.name = data.name;

  $scope.cancel = function(){
    $modalInstance.dismiss('Canceled');
  }; // end cancel

  $scope.save = function(){
    $modalInstance.close($scope.name);
  }; // end save

  $scope.hitEnter = function(evt){
    if(angular.equals(evt.keyCode,13) && !(angular.equals($scope.user.name,null) || angular.equals($scope.user.name,'')))
      $scope.save();
  };
});
