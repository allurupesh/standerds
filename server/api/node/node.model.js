'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var NodeSchema = new Schema({
  name: { type: String, trim: true },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Node' },
  isLeafNode: { type: Boolean, default: false }
});

module.exports = mongoose.model('Node', NodeSchema);
