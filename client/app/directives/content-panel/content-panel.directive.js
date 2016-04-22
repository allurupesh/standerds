'use strict';

angular.module('kishoreWebApp')
  .directive('contentPanel', function ($http, dialogs, Auth) {
    return {
      templateUrl: 'app/directives/content-panel/content-panel.html',
      restrict: 'E',
      scope: {
        topicNodeData: '=', //The currently selected root node (aka topic node). Can be null/undefined.
        selectedLeaf: '=' //The currently selected leaf node. Can be null/undefined.
      },
      link: function (scope, element, attrs) {
        scope.isUserLoggedIn = Auth.isLoggedIn;
        scope.isUserAdmin = Auth.isAdmin;
        scope.editing = false //flag indicating whether editing mode is engaged.
        scope.selectedContentType = null //the selected content type, can be null

        var DEFAULT_DISPLAYED_CONTENT = ""
        scope.displayedContent = DEFAULT_DISPLAYED_CONTENT //The html content displayed to the user or edited
        scope.contentTypes = null //The content types that should be displayed to the user.

        scope.$watch('selectedContentType', function(){
          if(!scope.selectedContentType){
            scope.displayedContent = DEFAULT_DISPLAYED_CONTENT
          }else{
            if(scope.selectedLeaf != null){
              var matchingContent = scope.selectedLeaf.contents[scope.selectedContentType._id]

              if(matchingContent){
                scope.displayedContent = matchingContent.html
              }else{
                scope.displayedContent = DEFAULT_DISPLAYED_CONTENT
              }
            }
          }
        })

        scope.$watch('topicNodeData', function(){
          if(!scope.topicNodeData){
            //TODO: clear the content types
          }else {
            $http.get('/api/contenttypes', {params: {topicId: scope.topicNodeData._id}}).then(function(results){
              console.log("Content Types found:")
              console.log(results.data)
              scope.contentTypes = results.data

              if(scope.contentTypes.length > 0) {
                scope.selectedContentType = scope.contentTypes[0]
              }
            }).catch(function(error){
              console.log(error)
              toastr.error("Error loading content types.")
            })
          }
        })

        scope.$watch('contentTypes', function(){
          //TODO: if null, show the content panel (clear the displayed content)
          //TODO: if empty, clear the displayed content
          //TODO: if not null, select the first item,
        })

        scope.addContentType = function(){
          dialogs.create('/app/dialogs/text-input-dialog.html','textInputDialogCtrl',{name:"", topicId:scope.topicNodeData._id}).result.then(function(newName) {

            $http.post('/api/contenttypes', {name: newName, topicId: scope.topicNodeData._id}).then(function (result) {
              scope.contentTypes.push(result.data)

              scope.selectedContentType = result.data //EXPL: auto-select the new content type
              toastr.success("Content Type \"" + newName + "\" created.")
            }).catch(function (error) {
              console.log(error)

              toastr.error("Failed to create the new content type.")
            })
          })
        }

        scope.toggleEditing = function(){
          if(scope.isUserAdmin()){
            scope.editing = !scope.editing
          }
        }

        //SUMMARY:
        //scope.selectContentType = function(contentType){
        //  scope.selectedContentType = contentType
        //
        //  if(scope.selectedLeaf && scope.selectedLeaf.contents && scope.selectedLeaf.contents[scope.selectedContentType._id]){
        //    scope.displayedContent = scope.selectedLeaf.contents[scope.selectedContentType._id].html
        //  }
        //}

        //scope.$watch('topicNodeData', function(){
        //  console.log("topicNodeData: " + scope.topicNodeData)
        //
        //  if(scope.topicNodeData){
        //    console.log("Getting content types for node " + scope.topicNodeData._id)
        //
        //    $http.get('/api/contenttypes', {params: {topicId: scope.topicNodeData._id}}).then(function(results){
        //      console.log("Content Types found:")
        //      console.log(results.data)
        //      scope.contentTypes = results.data
        //
        //      scope.selectContentType(scope.contentTypes[0])
        //    }).catch(function(error){
        //      console.log(error)
        //      toastr.error("Error loading content types.")
        //    })
        //  }else{
        //    console.log("Clearing contentTypes")
        //    scope.contentTypes = []
        //  }
        //} );

        scope.$watch("selectedLeaf", function(){
          scope.displayedContent = DEFAULT_DISPLAYED_CONTENT

          if(scope.selectedLeaf){
            scope.selectedLeaf.contents = {}

            $http.get('/api/contents', {params: {nodeId: scope.selectedLeaf.node._id}}).then(function(result){
              //EXPL: map to a dictionary for easy lookup
              result.data.forEach(function(content){
                scope.selectedLeaf.contents[content.contentTypeId] = content

                if( scope.selectedContentType && content.contentTypeId == scope.selectedContentType._id){
                  scope.displayedContent = scope.selectedLeaf.contents[scope.selectedContentType._id].html
                }
              })

              console.log("Already loaded contentTypes: " + scope.contentTypes.length)
              scope.contentTypes.forEach(function(contentType){
                if(!scope.selectedLeaf.contents[contentType._id]){
                  scope.selectedLeaf.contents[contentType._id] = {
                    contentTypeId:contentType._id,
                    nodeId:scope.selectedLeaf.node._id,
                    html:''
                  }
                }
              })
            })
          }
        })

        scope.saveContent = function(){
          if(!scope.selectedLeaf || !scope.selectedLeaf.node._id){throw "Assertion Failed"}
          if(!scope.selectedContentType || !scope.selectedContentType._id){throw "Assertion Failed"}

          var matchingContent = scope.selectedLeaf.contents[scope.selectedContentType._id]

          if(matchingContent && matchingContent._id){
            matchingContent.html = scope.displayedContent

            $http.put('/api/contents/' + matchingContent._id, matchingContent).then(function(result){
              scope.selectedLeaf.contents[scope.selectedContentType._id] = result.data
              scope.toggleEditing()
            }).catch(function(error){
              console.log(error)
              //TODO: notify error and revert?
            })
          }else{
            matchingContent = {
              contentTypeId:scope.selectedContentType._id,
              nodeId:scope.selectedLeaf.node._id,
              html:scope.displayedContent
            }

            console.log("Saving content: ")
            console.log(matchingContent)

            $http.post('/api/contents', matchingContent).then(function(result){
              scope.selectedLeaf.contents[scope.selectedContentType._id] = result.data
              scope.toggleEditing()
            }).catch(function(error){
              console.log(error)
            })
          }
        }
        //
        //scope.$watch('selectedLeaf', function(){
        //  scope.displayedContent = ""
        //
        //  if(scope.selectedLeaf){// && !scope.selectedLeaf.contents){
        //    $http.get('/api/contents', {params: {nodeId: scope.selectedLeaf.node._id}}).then(function(result){
        //      console.log("leaf contents count: " + result.data.length)
        //      scope.selectedLeaf.contents = {}
        //
        //      //EXPL: map to a dictionary for easy lookup
        //      result.data.forEach(function(content){
        //        scope.selectedLeaf.contents[content.contentTypeId] = content
        //
        //        if( scope.selectedContentType && content.contentTypeId == scope.selectedContentType._id){
        //          scope.displayedContent = scope.selectedLeaf.contents[scope.selectedContentType._id].html
        //        }
        //      })
        //
        //      console.log("Already loaded contentTypes: " + scope.contentTypes.length)
        //      scope.contentTypes.forEach(function(contentType){
        //        if(!scope.selectedLeaf.contents[contentType._id]){
        //          scope.selectedLeaf.contents[contentType._id] = {
        //            contentTypeId:contentType._id,
        //            nodeId:scope.selectedLeaf.node._id,
        //            html:''
        //          }
        //        }
        //      })
        //    })
        //  }else{
        //    console.log("Selected leaf is null, should be cleared out.")
        //  }
        //})

        scope.editContentTypeClick = function(contentType){
          var oldName = contentType.name

          dialogs.create('/app/dialogs/text-input-dialog.html','textInputDialogCtrl',{name:oldName}).result.then(function(newName){

            contentType.name = newName

            $http.put('/api/contentTypes/' + contentType._id, contentType).then(function(result){
              toastr.success("Content Type \"" + oldName + "\" renamed to \"" + contentType.name + "\".")
            }).catch(function(error){
              console.log(error)
              contentType.name = oldName //EXPL: Revert to previous name
              toastr.error("Could not update Content Type " + contentType.name + ".")
            })
          },function() {
            //DO NOTHING: Cancel clicked
          });
        }

        scope.deleteContentTypeClick = function(contentType){
          dialogs.confirm("Confirm Delete", "Are you sure you want to delete content type " + contentType.name + "?").result.then(function(){
            $http.delete('/api/contenttypes/' + contentType._id).then(function(){
              scope.contentTypes.splice(scope.contentTypes.indexOf(contentType), 1 );

              if(scope.selectedContentType == contentType){
                scope.selectedContentType = null
              }
              toastr.success("Content type '" + contentType.name + "' deleted.")
            }).catch(function(error){
              console.log(error)
              toastr.error("Error while deleting content type '" + contentType.name + "'.")
            })
          })
        }

        scope.tabClicked = function(contentType){
          scope.selectedContentType = contentType
        }
      }
    };
  });
