import OpenAI from 'openai'

const createPrompt = (type, payload) => {
  switch (type) {
    case 'rewriteResume':
      return `
You are a professional resume writer. Rewrite the following user experience to better match this job description.
Make the resume more relevant to the job requirements while maintaining honesty and accuracy.

JOB DESCRIPTION:
${payload.jobDescription}

USER EXPERIENCE:
${payload.userExperience}

Please rewrite the user experience section to:
1. Highlight relevant skills and experiences that match the job requirements
2. Use industry-specific keywords from the job description
3. Quantify achievements where possible
4. Maintain a professional tone
5. Keep the content truthful and accurate

Rewritten Experience:
`
    case 'analyzeJobDescription':
      return `
Analyze this job description and extract:
1. Key skills required
2. Key responsibilities
3. Company values or culture hints
4. Required qualifications
5. Nice-to-have skills

JOB DESCRIPTION:
${payload.jobDescription}

Provide a structured analysis:
`
    case 'generateCoverLetter':
      return `
Write a professional cover letter for this position based on the job description and user experience.

COMPANY: ${payload.company}
POSITION: ${payload.position}

JOB DESCRIPTION:
${payload.jobDescription}

USER EXPERIENCE:
${payload.userExperience}

Write a compelling cover letter that:
1. Shows enthusiasm for the company and role
2. Highlights relevant experience and skills
3. Connects the candidate's background to the job requirements
4. Is concise (250-350 words)
5. Has a professional tone

Cover Letter:
`
    case 'generateInterviewQuestions':
      return `
Based on this job description, generate 10 potential interview questions the candidate might be asked.

JOB DESCRIPTION:
${payload.jobDescription}

Generate questions that cover:
- Technical skills
- Behavioral questions
- Company/industry knowledge
- Problem-solving scenarios
- Cultural fit

List 10 interview questions:
`
    default:
      return null
  }
}

const createSystemMessage = (type) => {
  switch (type) {
    case 'rewriteResume':
      return 'You are an expert resume writer who specializes in tailoring resumes to specific job descriptions.'
    case 'analyzeJobDescription':
      return 'You are a career counselor who analyzes job descriptions to help candidates understand requirements.'
    case 'generateCoverLetter':
      return 'You are a professional cover letter writer who creates compelling, personalized cover letters.'
    case 'generateInterviewQuestions':
      return 'You are an interview coach who helps candidates prepare for job interviews.'
    default:
      return 'You are a helpful assistant.'
  }
}

export async function POST(request) {
  try {
    const apiKey = process.env.OPENAI_API_KEY
    
    if (!apiKey) {
      console.error('OPENAI_API_KEY is not set')
      return new Response(JSON.stringify({ error: 'OpenAI API key not configured. Please set OPENAI_API_KEY in .env.local' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const openai = new OpenAI({ apiKey })

    const body = await request.json()
    const { type, ...payload } = body

    if (!type) {
      return new Response(JSON.stringify({ error: 'Missing request type' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const prompt = createPrompt(type, payload)
    if (!prompt) {
      return new Response(JSON.stringify({ error: 'Unsupported AI request type' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    console.log(`Processing OpenAI request: ${type}`)

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: createSystemMessage(type)
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 1000,
      temperature: type === 'analyzeJobDescription' ? 0.3 : 0.7,
    })

    const result = response.choices?.[0]?.message?.content?.trim() || ''
    return new Response(JSON.stringify({ result }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('OpenAI API error:', error)
    const errorMessage = error.message || 'OpenAI request failed'
    console.error('Full error details:', {
      message: errorMessage,
      code: error.code,
      status: error.status,
      type: error.type
    })
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
