'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var ContentSchema = new Schema({
  contentTypeId: { type: mongoose.Schema.Types.ObjectId, ref: 'ContentType' },
  nodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Node' },
  html: { type: String, default: '', trim: true }
});

module.exports = mongoose.model('Content', ContentSchema)
