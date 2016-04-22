'use strict';

angular.module('kishoreWebApp')
  .directive('node', ['$timeout', 'Modal', 'dialogs', '$http', 'Auth', function ($timeout, Modal, dialogs, $http, Auth) {
    return {
      templateUrl: 'app/directives/node/node.html',
      restrict: 'EA',
      scope:{
        nodeData: '=',
        onCreate: '&',
        addChild: '&',
        onDelete: '&'
      },
      link: function (scope, element, attrs) {

        if(scope.onCreate){
          $timeout(function(){
            scope.onCreate()(scope.nodeData)
          })
        }

        scope.isUserLoggedIn = Auth.isLoggedIn;
        scope.isUserAdmin = Auth.isAdmin;

        var find = "/"
        var re = new RegExp(find, 'g');

        //console.log(scope.nodeData.name)
        //console.log(scope.nodeData.name.replace(re, "/ "))

        scope.$watch('nodeData.node.name', function(){
          scope.wrapFriendlyName = scope.nodeData.node.name.replace(re, "/ ");
          if(scope.wrapFriendlyName.length > 55){
            scope.wrapFriendlyName = scope.wrapFriendlyName.substring(0, 55) + "..."
          }
        })

        scope.addButtonClick = function(){
          scope.addChild()(scope.nodeData)
        }

        scope.editButtonClick = function(){
          var oldName = scope.nodeData.node.name

          dialogs.create('/app/dialogs/text-input-dialog.html','textInputDialogCtrl',{name:oldName}).result.then(function(newName) {
            scope.nodeData.node.name = newName

            $http.put('/api/nodes/' + scope.nodeData.node._id, scope.nodeData.node).then(function(result){
              //nodeData.node = result.data
              toastr.success("Node \"" + oldName + "\" renamed to \"" + scope.nodeData.node.name + "\".")
            }).catch(function(error){
              console.log(error)
              scope.nodeData.node.name = oldName //EXPL: Revert to previous name
              toastr.error("Could not update node " + scope.nodeData.node.name + ".")
            })
          })
        }

        scope.deleteButtonClick = Modal.confirm.delete(function(){
          scope.onDelete()(scope.nodeData)
        })
      }
    };
  }]);
