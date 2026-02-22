'use strict';

var _ = require('lodash');
var Node = require('./node.model');
var Content = require('../content/content.model');
var ContentType = require('../contentType/contentType.model')

// Get list of nodes
exports.index = async function(req, res) {
  try {
    var query = Node.find();

    if (req.query.hasOwnProperty("parentId")) {
      if (!req.query.parentId) {
        req.query.parentId = null;
      }

      console.log("Searching for nodes where parentId = " + req.query.parentId);
      query = query.where("parentId").equals(req.query.parentId);
    }

    if (req.query.hasOwnProperty("sortBy")) {
      //TODO: throw errors if sortBy is invalid
      query = query.sort(req.query.name);
    }

    const nodes = await query.exec();
    
    console.log("Found " + nodes.length + " nodes");
    return res.json(200, nodes);
  } catch (err) {
    return handleError(res, err);
  }
};

// Get a single node
exports.show = function(req, res) {
  Node.findById(req.params.id, function (err, node) {
    if(err) { return handleError(res, err); }
    if(!node) { return res.send(404); }
    return res.json(node);
  });
};

// Creates a new node in the DB.
exports.create = function(req, res) {
  Node.create(req.body, function(err, node) {
    if(err) { return handleError(res, err); }
    return res.json(201, node);
  });
};

// Updates an existing node in the DB.
exports.update = function(req, res) {
  if(req.body._id) { delete req.body._id; }
  Node.findById(req.params.id, function (err, node) {
    if (err) { return handleError(res, err); }
    if(!node) { return res.send(404); }
    var updated = _.merge(node, req.body);
    updated.save(function (err) {
      if (err) { return handleError(res, err); }
      return res.json(200, node);
    });
  });
};

// Deletes a node from the DB.
exports.destroy = function(req, res) {
  Node.findById(req.params.id, function (err, node) {
    if(err) { return handleError(res, err); }
    if(!node) { return res.send(404); }
    deleteNodeAndChildren(node);
    node.remove(function(err) {
      if(err) { return handleError(res, err); }
      return res.send(204);
    });
  });
};

//EXPL: Recursive function to delete Node children
function deleteNodeAndChildren(node) {
  var childrenQuery = Node.find().where("parentId").equals(node._id);

  childrenQuery.exec(function(err, nodes){
    if(err) { console.log("Error querying Node children: " + err); }
    for (var i=0;i<nodes.length;i++) {
      deleteNodeAndChildren(nodes[i]);
    }
  })

  deleteNodeContentAndContentType(node);
  console.log("Deleting Node: " + node._id)
  node.remove(function(err) {
    if(err) { console.log("Error deleting Node: " + err) }
  });
}

//EXPL: function to delete node content and content type
function deleteNodeContentAndContentType(node) {
  console.log("Deleting Content for Node: " + node._id)
  Content.remove({ nodeId: node._id}, function(err){
    console.log("Error deleting Content: " + err);
  });

  console.log("Deleting ContentType for Node: " + node._id)
  ContentType.remove({ topicId: node._id}, function(err){
    console.log("Error deleting ContentType: " + err);
  });
}

function handleError(res, err) {
  return res.send(500, err);
}
