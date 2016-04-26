'use strict';

angular.module('kishoreWebApp')
  .controller('MainCtrl', function ($scope,$location) {
    var path = $location.path()
    var normalized = path.toLowerCase();

    $scope.nodes = [];
    $scope.topics = [];

    $scope.onLeafSelected = function(selectedNode) {
      $scope.selectedNode = selectedNode;
    }

    $scope.onTopicSelected = function(rootNode){
      $scope.treeData = rootNode
      $scope.selectedNode = null
    }
  });
