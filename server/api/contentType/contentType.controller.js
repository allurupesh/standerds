'use strict';

var _ = require('lodash');
var ContentType = require('./contentType.model');

// Get list of contentTypes
exports.index = function(req, res) {
  var query = ContentType.find()

  if(req.query.hasOwnProperty("topicId")){
    if(!req.query.topicId){
      req.query.topicId = null
    }

    console.log("Searching for content where topicId = " + req.query.topicId)
    query = query.where("topicId").equals(req.query.topicId)
  }

  query.exec(function(err, contentTypes){
    if(err) { return handleError(res, err); }

    console.log("Found " + contentTypes.length + " contentTypes")
    return res.json(200, contentTypes);
  })
};

// Get a single contentType
exports.show = function(req, res) {
  ContentType.findById(req.params.id, function (err, contentType) {
    if(err) { return handleError(res, err); }
    if(!contentType) { return res.send(404); }
    return res.json(contentType);
  });
};

// Creates a new contentType in the DB.
exports.create = function(req, res) {
  ContentType.create(req.body, function(err, contentType) {
    if(err) { return handleError(res, err); }
    return res.json(201, contentType);
  });
};

// Updates an existing contentType in the DB.
exports.update = function(req, res) {
  if(req.body._id) { delete req.body._id; }
  ContentType.findById(req.params.id, function (err, contentType) {
    if (err) { return handleError(res, err); }
    if(!contentType) { return res.send(404); }
    var updated = _.merge(contentType, req.body);
    updated.save(function (err) {
      if (err) { return handleError(res, err); }
      return res.json(200, contentType);
    });
  });
};

// Deletes a contentType from the DB.
exports.destroy = function(req, res) {
  ContentType.findById(req.params.id, function (err, contentType) {
    if(err) { return handleError(res, err); }
    if(!contentType) { return res.send(404); }
    contentType.remove(function(err) {
      if(err) { return handleError(res, err); }
      return res.send(204);
    });
  });
};

function handleError(res, err) {
  return res.send(500, err);
}
