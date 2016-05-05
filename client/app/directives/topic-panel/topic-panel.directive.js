'use strict';

angular.module('kishoreWebApp')
  .directive('topicPanel', function ($http, dialogs) {

    var filteredNodes = [
      "DOCUMENTATION STANDARDS", 
      "CONSTRUCTION STANDARDS", 
      "DESIGN STANDARDS", 
      "PRODUCT STANDARDS", 
      "QUALITY STANDARDS", 
      "TEST STANDARDS"
    ];

    return {
      templateUrl: 'app/directives/topic-panel/topic-panel.html',
      restrict: 'E',
      scope: {
        onTopicSelected: '&'
      },
      link: function (scope, element, attrs) {
        var returnNodes = [];
        $http.get('/api/nodes', {params: {parentId: '', sortBy: 'name'}}).success(function(nodes) {
            // filter nodes for the left navigation (only used in design standards)
            if (nodes) {
                for (var i=0; i < nodes.length; i++) {
                    var node = nodes[i];
                    if (_.indexOf(filteredNodes, node.name) !== -1) {
                        returnNodes.push(node);
                    }
                }
                scope.topics = returnNodes;
            }
        });

        scope.topicTabClick = function(topic){
          if(scope.selectedTopic == topic){
            setSelectedTopic(null)
          }else{
            setSelectedTopic(topic)
          }
        }

        function setSelectedTopic(topic){
          scope.selectedTopic = topic
          scope.onTopicSelected()(topic)
        }

        scope.addTopicClick = function(){
          dialogs.create('/app/dialogs/text-input-dialog.html','textInputDialogCtrl',{name:''}).result.then(function(newName) {

            $http.post('/api/nodes', {name: newName}).then(function (result) {
              var newNode = result.data

              scope.topics.push(newNode)
              toastr.success("Topic \"" + newName + "\" created.")
            }).catch(function (error) {
              console.log(error)

              toastr.error("Failed to create the new topic.")
            })
          })
        }

        scope.editButtonClick = function(topic){
          var oldName = topic.name

          dialogs.create('/app/dialogs/text-input-dialog.html','textInputDialogCtrl',{name:topic.name}).result.then(function(newName){

            topic.name = newName

            $http.put('/api/nodes/' + topic._id, topic).then(function(result){
              toastr.success("Topic \"" + oldName + "\" renamed to \"" + topic.name + "\".")
            }).catch(function(error){
              console.log(error)
              topic.name = oldName //EXPL: Revert to previous name
              toastr.error("Could not update topic " + topic.name + ".")
            })
          },function() {
            //DO NOTHING: Cancel clicked
          });
        }

        scope.deleteTopicClick = function(topic) {
          dialogs.confirm("Confirm Delete", "Are you sure you want to delete topic \"" + topic.name + "\"?").result.then(function(){
            $http.delete('/api/nodes/' + topic._id).then(function(){
              scope.topics.splice(scope.topics.indexOf(topic), 1 );

              if(scope.selectedTopic == topic){
                setSelectedTopic(null)
              }
              toastr.success("Topic \"" + topic.name + "\" deleted.")
            }).catch(function(error){
              console.log(error)
              toastr.error("Error while deleting topic '" + topic.name + "'.")
            })
          })
        }
      }
    };
  })
