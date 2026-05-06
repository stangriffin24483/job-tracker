import { db } from './firebase'
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  where
} from 'firebase/firestore'

const JOBS_COLLECTION = 'jobs'

// Add a new job application
export const addJob = async (jobData) => {
  try {
    const docRef = await addDoc(collection(db, JOBS_COLLECTION), {
      ...jobData,
      createdAt: new Date(),
      updatedAt: new Date()
    })
    return { id: docRef.id, ...jobData }
  } catch (error) {
    console.error('Error adding job:', error)
    throw error
  }
}

// Get all job applications
export const getJobs = async () => {
  try {
    const q = query(collection(db, JOBS_COLLECTION), orderBy('createdAt', 'desc'))
    const querySnapshot = await getDocs(q)
    const jobs = []
    querySnapshot.forEach((doc) => {
      jobs.push({ id: doc.id, ...doc.data() })
    })
    return jobs
  } catch (error) {
    console.error('Error getting jobs:', error)
    throw error
  }
}

// Update a job application
export const updateJob = async (jobId, updateData) => {
  try {
    const jobRef = doc(db, JOBS_COLLECTION, jobId)
    await updateDoc(jobRef, {
      ...updateData,
      updatedAt: new Date()
    })
    return { id: jobId, ...updateData }
  } catch (error) {
    console.error('Error updating job:', error)
    throw error
  }
}

// Delete a job application
export const deleteJob = async (jobId) => {
  try {
    await deleteDoc(doc(db, JOBS_COLLECTION, jobId))
    return jobId
  } catch (error) {
    console.error('Error deleting job:', error)
    throw error
  }
}

// Get jobs by status
export const getJobsByStatus = async (status) => {
  try {
    const q = query(
      collection(db, JOBS_COLLECTION),
      where('status', '==', status),
      orderBy('createdAt', 'desc')
    )
    const querySnapshot = await getDocs(q)
    const jobs = []
    querySnapshot.forEach((doc) => {
      jobs.push({ id: doc.id, ...doc.data() })
    })
    return jobs
  } catch (error) {
    console.error('Error getting jobs by status:', error)
    throw error
  }
}