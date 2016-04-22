'use strict';

angular.module('kishoreWebApp')
  .controller('MainCtrl', function ($scope, Auth, $location) {
    var path = $location.path()
    var normalized = path.toLowerCase();

    if(!Auth.isLoggedIn()){
      $location.path( "/" );
    }

    $scope.nodes = [];
    $scope.topics = [];
    $scope.isUserLoggedIn = Auth.isLoggedIn;
    $scope.isUserAdmin = Auth.isAdmin;

    $scope.onLeafSelected = function(selectedNode) {
      $scope.selectedNode = selectedNode;
    }

    $scope.onTopicSelected = function(rootNode){
      $scope.treeData = rootNode
      $scope.selectedNode = null
    }
  });
