'use strict';

angular.module('kishoreWebApp')
  .controller('LandingCtrl', function ($scope, $http, $location) {
  		$scope.topics = [];
  		// categories to be displayed on the landing page
  		$scope.displayNodes = [{
  			name : 'DOCUMENTATION STANDARDS',
        displayName : 'Concrete Engineering Standards',
  			url : 'main',
        boxTitle : 'Compilation'
  		}, {
  			name : 'JOBS (Jumpstart Our Business Startups) Act',
        displayName : 'JOBS Act',
  			url : 'remain',
        boxTitle : 'Regulation'
  		}, {
  			name : 'ADOBE LEGAL',
        displayName : 'Adobe Terms & Conditions',
  			url : 'remain',
        boxTitle : 'Legal'
  		},{
  			name : 'BIOLOGICAL TAXONOMY (LIFE FORMS)',
        displayName : 'Biological Taxonomy',
  			url : 'remain',
        boxTitle : 'Classification'
  		}, {
  			name : 'AUTONOMOUS VEHICLES POLICIES',
        displayName : 'Autonomous Vehicles',
  			url : 'remain',
        boxTitle : 'Report'
  		}, {
  			name : 'BITCOIN/VIRTUAL CURRENCY GUIDELINES',
        displayName : 'Bitcoin/Virtual currency',
  			url : 'remain',
        boxTitle : 'Guide'
  		},{
        name : 'EMPLOYEE HANDBOOK',
        displayName : 'Employee Handbook',
        url : 'remain',
        boxTitle : 'Manual'
      },{
        name : 'CHARITABLE ORGs (large & highly-rated)',
        displayName : 'Charitable Organizations',
        url : 'remain',
        boxTitle : 'Lists'
      }, {
        name : 'FUNDAMENTAL PHYSICAL CONSTANTS',
        displayName : 'Fundamental Physical Constants',
        url : 'remain',
        boxTitle : 'Data-sets'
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
                    displayName : value.displayName,
        	 					url : value.url,
                    boxTitle : value.boxTitle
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
			//$location.path('/' + topic.url);
      $location.path(topic.url).search({id: topic.node_id});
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
