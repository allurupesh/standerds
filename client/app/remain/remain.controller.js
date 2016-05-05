'use strict';

angular.module('kishoreWebApp')
  .controller('RemainCtrl', function ($scope,$location,$stateParams,$http) {
    var path = $location.path()
    var normalized = path.toLowerCase();

    $scope.nodes = [];
    $scope.topics = [];

    // node id to be displayed
    $scope.id = $stateParams.id;

    // find the node
    if ($scope.id) {
      $http.get('/api/nodes/' + $scope.id).success(function(node) {
            $scope.treeData = node; // set tree data to returned node
      });      
    }

    $scope.onLeafSelected = function(selectedNode) {
      $scope.selectedNode = selectedNode;
    }

    $scope.onTopicSelected = function(rootNode){
      $scope.treeData = rootNode
      $scope.selectedNode = null
    }

  });
