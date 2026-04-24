import Fastify from 'fastify'
import cors from '@fastify/cors'
import pkg from 'pg'

const { Pool } = pkg

const fastify = Fastify()

await fastify.register(cors, {
  origin: true
})

const pool = new Pool({
  user: 'postgres',
  password: 'senai',
  host: 'localhost',
  port: 5432,
  database: 'familia'
})

fastify.post('/formularios', async (req) => {
  const { titulo } = req.body

  const { rows } = await pool.query(
    'insert into formulario (titulo) values ($1) returning *',
    [titulo]
  )

  return rows[0]
})

fastify.get('/formularios', async () => {
  const { rows } = await pool.query(
    'select * from formulario'
  )

  return rows
})

fastify.post('/questoes', async (req) => {
  const {
    formulario_id,
    pergunta,
    alternativa_a,
    alternativa_b,
    alternativa_c,
    alternativa_d,
    resposta_correta,
    peso
  } = req.body

  const { rows } = await pool.query(
    `insert into questoes
    (formulario_id, pergunta, alternativa_a, alternativa_b, alternativa_c, alternativa_d, resposta_correta, peso)
    values ($1,$2,$3,$4,$5,$6,$7,$8)
    returning *`,
    [
      formulario_id,
      pergunta,
      alternativa_a,
      alternativa_b,
      alternativa_c,
      alternativa_d,
      resposta_correta,
      peso
    ]
  )

  return rows[0]
})

fastify.get('/formularios/:id', async (req) => {
  const { id } = req.params

  const form = await pool.query(
    'select * from formulario where id=$1',
    [id]
  )

  const questoes = await pool.query(
    'select * from questoes where formulario_id=$1',
    [id]
  )

  return {
    ...form.rows[0],
    questoes: questoes.rows
  }
})

fastify.post('/responder', async (req) => {
  const { formulario_id, nome_usuario, respostas } = req.body

  const { rows: questoes } = await pool.query(
    'select id, resposta_correta, peso from questoes where formulario_id=$1',
    [formulario_id]
  )

  let nota = 0

  for (const q of questoes) {
    const resp = respostas.find(
      r => r.questao_id === q.id
    )

    if (resp && resp.resposta === q.resposta_correta) {
      nota += q.peso
    }
  }

  await pool.query(
    `insert into resultados
    (formulario_id, nome_usuario, nota)
    values ($1,$2,$3)`,
    [formulario_id, nome_usuario, nota]
  )

  return { nota }
})

fastify.get('/ranking/:formulario_id', async (req) => {
  const { formulario_id } = req.params

  const { rows } = await pool.query(
    `select nome_usuario, nota
     from resultados
     where formulario_id=$1
     order by nota desc`,
    [formulario_id]
  )

  return rows
})

fastify.listen({
  port: 3000
})