const fastify = require('fastify')({ logger: true });
const path = require('path');
const bcrypt = require('bcrypt');

// Раздаём статику (папка public)
fastify.register(require('@fastify/static'), {
  root: path.join(__dirname, 'public'),
});

// POST /secret-recipe — хеширование
fastify.post('/secret-recipe', async (request, reply) => {
  const { ingredients } = request.body;

  if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
    return reply.status(400).send({ error: 'Нужно передать массив ингредиентов' });
  }

  const combined = ingredients.join(',');
  const hash = await bcrypt.hash(combined, 10);

  return {
    message: 'Ваш секретный рецепт зашифрован!',
    secretCode: hash,
  };
});

// POST /verify-recipe — проверка по хешу
fastify.post('/verify-recipe', async (request, reply) => {
  const { ingredients, hash } = request.body;

  if (!ingredients || !Array.isArray(ingredients) || !hash) {
    return reply.status(400).send({ error: 'Нужно передать ingredients и hash' });
  }

  const combined = ingredients.join(',');
  const match = await bcrypt.compare(combined, hash);

  return { match };
});

fastify.listen({ port: 3000 }, (err) => {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  console.log('Сервер: http://localhost:3000');
});
