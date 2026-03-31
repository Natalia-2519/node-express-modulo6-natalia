const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.DB_URL, {
  dialect: 'postgres',
  dialectOptions: {
    host: 'localhost',
    port: 5432,
    ssl: false
  }
});

module.exports = sequelize;