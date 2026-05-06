import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY,
})

export async function rewriteResume(jobDescription, userExperience) {
  try {
    const prompt = `
You are a professional resume writer. Rewrite the following user experience to better match this job description.
Make the resume more relevant to the job requirements while maintaining honesty and accuracy.

JOB DESCRIPTION:
${jobDescription}

USER EXPERIENCE:
${userExperience}

Please rewrite the user experience section to:
1. Highlight relevant skills and experiences that match the job requirements
2. Use industry-specific keywords from the job description
3. Quantify achievements where possible
4. Maintain a professional tone
5. Keep the content truthful and accurate

Rewritten Experience:
`

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert resume writer who specializes in tailoring resumes to specific job descriptions.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.7,
    })

    return response.choices[0].message.content.trim()
  } catch (error) {
    console.error('Error rewriting resume:', error)
    throw new Error('Failed to rewrite resume. Please check your OpenAI API key.')
  }
}

export async function analyzeJobDescription(jobDescription) {
  try {
    const prompt = `
Analyze this job description and extract:
1. Key skills required
2. Key responsibilities
3. Company values or culture hints
4. Required qualifications
5. Nice-to-have skills

JOB DESCRIPTION:
${jobDescription}

Provide a structured analysis:
`

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a career counselor who analyzes job descriptions to help candidates understand requirements.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 800,
      temperature: 0.3,
    })

    return response.choices[0].message.content.trim()
  } catch (error) {
    console.error('Error analyzing job description:', error)
    throw new Error('Failed to analyze job description.')
  }
}

export async function generateCoverLetter(jobDescription, userExperience, company, position) {
  try {
    const prompt = `
Write a professional cover letter for this position based on the job description and user experience.

COMPANY: ${company}
POSITION: ${position}

JOB DESCRIPTION:
${jobDescription}

USER EXPERIENCE:
${userExperience}

Write a compelling cover letter that:
1. Shows enthusiasm for the company and role
2. Highlights relevant experience and skills
3. Connects the candidate's background to the job requirements
4. Is concise (250-350 words)
5. Has a professional tone

Cover Letter:
`

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a professional cover letter writer who creates compelling, personalized cover letters.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 600,
      temperature: 0.7,
    })

    return response.choices[0].message.content.trim()
  } catch (error) {
    console.error('Error generating cover letter:', error)
    throw new Error('Failed to generate cover letter.')
  }
}

export async function generateInterviewQuestions(jobDescription) {
  try {
    const prompt = `
Based on this job description, generate 10 potential interview questions the candidate might be asked.

JOB DESCRIPTION:
${jobDescription}

Generate questions that cover:
- Technical skills
- Behavioral questions
- Company/ industry knowledge
- Problem-solving scenarios
- Cultural fit

List 10 interview questions:
`

    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an interview coach who helps candidates prepare for job interviews.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 500,
      temperature: 0.6,
    })

    return response.choices[0].message.content.trim()
  } catch (error) {
    console.error('Error generating interview questions:', error)
    throw new Error('Failed to generate interview questions.')
  }
}