'use strict';

angular.module('kishoreWebApp')
    .directive('d3Tree', ['$window', '$http', '$timeout', 'Auth', function ($window, $http, $timeout, Auth) {
    return {
      templateUrl: 'app/directives/d3-tree/d3-tree.html',
      restrict: 'E',
      scope:{
        treeData: '=',
        onLeafSelected: '&',
        nodeWidth: '=?',
        nodeNameField: '=?',
        childrenField: '=?',
        animationDuration: '=?'
      },
      link: function (scope, element, attrs) {
        //SUMMARY: This contains the presented tree "levels"...aka displayed children depth.
        scope.treeLevels = []
        scope.isUserLoggedIn = Auth.isLoggedIn;
        scope.isUserAdmin = Auth.isAdmin;

        function clearData(){
          console.log("+ clearData")

          removeUpToTreeLevel(0)
          //EXPL: if treeData doesn't exist or is null, clear the tree.
          scope.jsPlumbInstance.reset()
          //scope.jsPlumbInstance.removeAllEndpoints()
          scope.treeLevels = []

          console.log("- clearData")
        }

        scope.treeViewData = null

        function convertNodeToTreeViewData(node, treeLevel, parent){
          console.log("+ convertNodeToTreeViewData")

          ++treeLevel //HACK: everything is geared for treeLevel to start at 1 for some reason...need to fix this.

          var treeViewData = {
            elementId:"node-" + node._id,
            node:node,
            parent:parent,
            treeLevel:treeLevel
          }

          return treeViewData
        }

        scope.$watch('treeData', function(){
          clearData()

          if(scope.treeData){
            scope.treeViewData = convertNodeToTreeViewData(scope.treeData, 0)

            scope.treeLevels = [[scope.treeViewData]]
          }
        });

        function scollToBottom(){
          $('d3-tree').scrollTo("#tree-level-" + (scope.treeLevels.length - 1), {duration:600, axis: 'y'})
        }

        scope.jsPlumbInstance = jsPlumb.getInstance({Container:"#tree-container"});

        scope.childNodesDrawn = []
        scope.childNodesDrawnPendingCount = 0

        function drawChildNodeConnections(){
          scope.jsPlumbInstance.batch(function () {
            scope.childNodesDrawn.forEach(function(treeViewData){
              if(treeViewData.parent){
                drawConnection(treeViewData.parent.elementId, treeViewData.elementId)
              }
            })
          });
          scollToBottom()
        }

        scope.onNodeDraw = function(treeViewData){
          scope.childNodesDrawn.push(treeViewData)
          scope.childNodesDrawnPendingCount--
          if(scope.childNodesDrawnPendingCount == 0){
            drawChildNodeConnections()
          }

          //Start loading children of drawn child:

          if(treeViewData.node.children){
            console.log("formatting children for " + treeViewData.node.name)

            treeViewData.children = treeViewData.node.children.forEach(function(childNode){
              convertNodeToTreeViewData(childNode, childLevel, treeViewData)
            })
          }else{
            console.log("loading children for " + treeViewData.node.name)

            //TODO: show loading, block events
            $http.get('/api/nodes', {params:{parentId:treeViewData.node._id}}).then(function(result){
              treeViewData.children = result.data.map(function(childNode){
                return convertNodeToTreeViewData(childNode, treeViewData.treeLevel, treeViewData)
              })
            }).catch(function(error){
              console.log(error)
              //TODO: handle error
            })
          }
        }

        function drawConnection(parentId, childId){
          scope.jsPlumbInstance.connect({
            source: parentId,
            target: childId,
            anchor:[ "BottomCenter", "TopCenter" ],
            endpoint:[ "Rectangle", { width:.01, height:.01} ],
            endpointStyle:{fillStyle:'#34495e'},
            paintStyle:{ strokeStyle:"#2980b9", lineWidth:3 },
            connector:[ "Bezier", {curviness:10, stub:0, type:"normal" } ]
          });
        }

        scope.onDeleteClick = function(treeViewData){
          deleteNode(treeViewData)
        }

        function deleteNode(treeViewData){
          //EXPL: remove child from parent

          $http.delete('/api/nodes/' + treeViewData.node._id, treeViewData.node).then(function(result){
            //TODO: display confirmation
            console.log("removing connections {id: " + treeViewData.node._id + "}")

            collapseNode(treeViewData)

            scope.jsPlumbInstance.detachAllConnections(treeViewData.elementId)
            scope.jsPlumbInstance.remove(treeViewData.elementId)

            //TODO: splice on node and treeviewdata?
            treeViewData.parent.children.splice(treeViewData.parent.children.indexOf(treeViewData), 1 );

            $timeout(function(){scope.jsPlumbInstance.repaintEverything()})
          }).catch(function(error){
            console.log(error)
            //TODO: display error
          })
        }

        angular.element($window).bind('resize', function () {
          scope.jsPlumbInstance.repaintEverything()
        });

        function collapseNode(treeViewData){
          console.log("+ collapaseNode")

          selectLeaf(null)

          if(treeViewData.expanded){
            treeViewData.expanded = false

            removeUpToTreeLevel(treeViewData.treeLevel)
          }

          console.log("+ collapaseNode")
        }

        function expandNode(treeViewData){
          console.log("+ expandNode")
          console.log(treeViewData)

          if(!treeViewData.expanded){
            treeViewData.expanded = true

            if(treeViewData.parent){
              treeViewData.parent.children.forEach(function(sibling){
                if(sibling != treeViewData){
                  collapseNode(sibling)
                }
              })
            }

            //TODO: don't set this a second time?
            //treeViewData.children.forEach(function(child){
            //  child.parent = treeViewData
            //  child.treeLevel = nodeData.treeLevel + 1
            //})

            scope.childNodesDrawnPendingCount = treeViewData.children.length
            scope.treeLevels.push(treeViewData.children)
          }

          console.log("- expandNode")
        }

        function toggleNodeExpansion(treeViewData){
          if (!treeViewData.expanded) {
            expandNode(treeViewData)
          } else {
            collapseNode(treeViewData)
          }
        }

        function selectLeaf(treeViewData){
          console.log("selected leaf")
          scope.selectedLeafNode = treeViewData

          scope.onLeafSelected()(treeViewData)
        }

        function isLeaf(treeViewData){
          return !(treeViewData.children && treeViewData.children.length > 0)
        }

        scope.onNodeClick = function (treeViewData) {
          if (isLeaf(treeViewData)) {
            selectLeaf(treeViewData)
          }else{
            toggleNodeExpansion(treeViewData)
          }
        }

        //scope.newNodeIdCounter = -1

        scope.addChildClick = function(parentTreeData){
          var newNode = {name:"New Node", parentId:parentTreeData.node._id}

          $http.post('/api/nodes', newNode).then(function(result){
            newNode = result.data

            var newTreeData = convertNodeToTreeViewData(newNode, parentTreeData.treeLevel + 1, parentTreeData)

            scope.childNodesDrawnPendingCount = 1
            parentTreeData.children.push(newTreeData)

            if(!expandNode.expanded){
              expandNode(parentTreeData)
            }
          }).catch(function(error){
            //TODO: show error to screen
            console.log(error)
          })
        }

        function removeUpToTreeLevel(treeLevelIndex){
          console.log("+ removeUpToTreeLevel")

          console.log(scope.treeLevels.length)

          scope.jsPlumbInstance.batch(function () {
            for (var index = scope.treeLevels.length - 1; index >= treeLevelIndex; --index) {
              console.log("treeLevels count: " + scope.treeLevels.length + ", index: " + index)

              var treeLevel = scope.treeLevels[index]

              //EXPL: remove connections for children
              console.log("treelevel length: " + treeLevel.length)

              for (var childIndex = 0; childIndex < treeLevel.length; ++childIndex) {
                var child = treeLevel[childIndex]

                child.expanded = false

                console.log("removing connections {child: " + child.elementId + "}")

                scope.jsPlumbInstance.detachAllConnections(child.elementId)
                scope.jsPlumbInstance.remove(child.elementId)
              }
            }


          })

          scope.treeLevels = scope.treeLevels.slice(0, treeLevelIndex)

          console.log(scope.treeLevels.length)

          console.log("- removeUpToTreeLevel")
        }

        //function setTreeLevels(root, level){
        //  root.treeLevel = level
        //
        //  ++level
        //
        //  for(var childIndex in root.children){
        //    var child = root.children[childIndex]
        //
        //    setTreeLevels(child, level)
        //  }
        //}
      }
    }
  }])
