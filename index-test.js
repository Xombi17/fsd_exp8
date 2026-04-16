const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('Connected');

    // Insert sample data
    await User.deleteMany({});
    await User.insertMany([
      { name: 'Alice', email: 'alice@gmail.com', age: 22, hobbies: ['reading', 'coding'], bio: 'loves technology', userId: 'u001' },
      { name: 'Bob',   email: 'bob@gmail.com',   age: 28, hobbies: ['gaming'],            bio: 'gamer and developer',  userId: 'u002' },
      { name: 'Carol', email: 'carol@gmail.com', age: 35, hobbies: ['reading', 'travel'], bio: 'travel enthusiast',    userId: 'u003' },
    ]);
    console.log('Sample data inserted');

    // Test 1 — Single field index on name
    const nameQuery = await User.find({ name: 'Alice' })
      .explain('executionStats');
    console.log('\n[Single Index - name]');
    console.log('Stage:', nameQuery.executionStats.executionStages.stage);
    console.log('Docs examined:', nameQuery.executionStats.totalDocsExamined);
    console.log('Keys examined:', nameQuery.executionStats.totalKeysExamined);
    console.log('Execution time (ms):', nameQuery.executionStats.executionTimeMillis);

    // Test 2 — Compound index on email + age
    const compoundQuery = await User.find({ email: 'bob@gmail.com', age: 28 })
      .explain('executionStats');
    console.log('\n[Compound Index - email + age]');
    console.log('Stage:', compoundQuery.executionStats.executionStages.stage);
    console.log('Docs examined:', compoundQuery.executionStats.totalDocsExamined);
    console.log('Keys examined:', compoundQuery.executionStats.totalKeysExamined);
    console.log('Execution time (ms):', compoundQuery.executionStats.executionTimeMillis);

    // Test 3 — Text search on bio
    const textQuery = await User.find({ $text: { $search: 'technology' } })
      .explain('executionStats');
    console.log('\n[Text Index - bio]');
    console.log('Stage:', textQuery.executionStats.executionStages.stage);
    console.log('Docs examined:', textQuery.executionStats.totalDocsExamined);
    console.log('Keys examined:', textQuery.executionStats.totalKeysExamined);
    console.log('Execution time (ms):', textQuery.executionStats.executionTimeMillis);

    mongoose.disconnect();
  })
  .catch(err => console.log(err));
