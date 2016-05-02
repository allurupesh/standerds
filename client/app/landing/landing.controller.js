'use strict';

angular.module('kishoreWebApp')
  .controller('LandingCtrl', function ($scope, $http, $location) {
  		$scope.topics = [];
  		// categories to be displayed on the landing page
  		$scope.displayNodes = [{
  			name : 'DOCUMENTATION STANDARDS',
  			url : 'main'
  		}, {
  			name : 'CONSTRUCTION STANDARDS',
  			url : 'main'
  		}, {
  			name : 'DESIGN STANDARDS',
  			url : 'main'
  		},{
  			name : 'PRODUCT STANDARDS',
  			url : 'main'
  		}, {
  			name : 'QUALITY STANDARDS',
  			url : 'main'
  		}, {
  			name : 'TEST STANDARDS',
  			url : 'main'
  		}];

  		$scope.colors = ['#D7BDE2','#5DADE2','#A3E4D7','#AAB7B8','#EC7063','#3498DB'];
  		$scope.bgColor = { "background-color": "#e67e22" };
  		// get all nodes from the database and filter with displayNodes
		$http.get('/api/nodes', {params: {parentId: '', sortBy: 'name'}}).success(function(nodes) {
			 var filteredNodes = [];
        	 if (nodes) {
        	 	for (var i=0; i < nodes.length; i++) {
        	 		var node = nodes[i];
        	 		_.forEach($scope.displayNodes, function (value, key) {
        	 			if (value.name === node.name) {
        	 				filteredNodes.push({
        	 					node : node,
        	 					url : value.url
        	 				});
        	 			}
        	 		});
        	 	}
        	 	nodes = filteredNodes;
        	 } 

        	 $scope.topics = nodes;

        	 console.log('scope topics ', $scope.topics);
        });  

		$scope.setTopicColor = function (index) {
			$scope.bgColor = { "background-color" : $scope.colors[index] }
		}

		$scope.checkUrl = function (topic) {
			$scope.topicTabClick(topic);
			$location.path('/' + topic.url);
		}

        $scope.topicTabClick = function(topic){
          if($scope.selectedTopic == topic){
            setSelectedTopic(null);
          }else{
            setSelectedTopic(topic);
          }
        }

        function setSelectedTopic(topic){
          $scope.selectedTopic = topic;
        }        		
  });
