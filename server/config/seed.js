/**
 * Populate DB with sample data on server start
 * to disable, edit config/environment/index.js, and set `seedDB: false`
 */

'use strict';

var mongoose = require('mongoose');

var User = require('../api/user/user.model');
var Node = require('../api/node/node.model');
var Content = require('../api/content/content.model');
var ContentType = require('../api/contentType/contentType.model');
