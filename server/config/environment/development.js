'use strict';

// Development specific configuration
// ==================================
module.exports = {
  // MongoDB connection options
  mongo: {
    uri: 'mongodb://localhost/kishoreweb-dev'

    //staging url
    //uri: 'mongodb://rpatel:rpatel2016@ds061288.mlab.com:61288/heroku_app35384248'

    //production uri
    //uri: 'mongodb://heroku:lleNWKZQKPYn81tEZPuvAONK6CaQB6YRO-QWdOhth2IpoTUcTEAuA6fMrIagA6lFfdxkMiujQPQHj62Si0vN_g@candidate.53.mongolayer.com:10274,candidate.52.mongolayer.com:10673/app35384248'
  },

  seedDB: false
};
