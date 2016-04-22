'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var ContentTypeSchema = new Schema({
  topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Node' },
  name: { type: String, trim: true }
});

module.exports = mongoose.model('ContentType', ContentTypeSchema);
