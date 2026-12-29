const {db} = require("./database")

module.exports = {
    development:db,
    test:db,
    production:db,
}