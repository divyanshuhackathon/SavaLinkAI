import React, { useState, useEffect } from 'react';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  arrayUnion, 
  increment 
} from 'firebase/firestore';
import { 
  db, 
  seedInitialDataIfEmpty, 
  signInWithGoogle, 
  signOutUser,
  initialSampleTasks,
  initialSampleVolunteers
} from './firebase';
import { TaskAlert, UserProfile, UserRole, ImpactCertificate } from './types';
import { Navbar } from './components/Navbar';
import { VolunteerDashboard } from './components/VolunteerDashboard';
import { NgoDashboard } from './components/NgoDashboard';
import { TaskPostModal } from './components/TaskPostModal';
import { ChatbotWidget } from './components/ChatbotWidget';
import { CertificateModal } from './components/CertificateModal';
import { DisasterFeedModal } from './components/DisasterFeedModal';
import { AuthModal } from './components/AuthModal';

export default function App() {
  // Global State
  const [tasks, setTasks] = useState<TaskAlert[]>(initialSampleTasks);
  const [volunteers, setVolunteers] = useState<UserProfile[]>(initialSampleVolunteers);
  const [certificates, setCertificates] = useState<ImpactCertificate[]>([]);
  
  // Active User Profile & Role
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('savalink_active_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return {
      id: 'vol_aarav_01',
      name: 'Aarav Sharma',
      email: 'aarav.volunteer@savalink.org',
      role: 'volunteer',
      location: 'Indiranagar, Bengaluru',
      lat: 12.9716,
      lng: 77.5946,
      phone: '+91 98450 12345',
      skills: ['First Aid', 'Emergency Driving', 'Search & Rescue', 'Food Distribution'],
      rating: 4.9,
      status: 'active',
      impactPoints: 240,
      tasksCompleted: 8,
      badges: ['Rapid Responder', 'Life Saver', 'Flood Guardian']
    };
  });

  const [activeRole, setActiveRole] = useState<UserRole>(currentUser?.role || 'volunteer');

  // Modals
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isDisasterFeedOpen, setIsDisasterFeedOpen] = useState(false);
  const [viewingCertificate, setViewingCertificate] = useState<ImpactCertificate | null>(null);

  // User Coordinates with Geolocation
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number }>({
    lat: 12.9716,
    lng: 77.5946
  });

  // 1. Initial Data Seeding & Geolocation
  useEffect(() => {
    seedInitialDataIfEmpty();

    // Ensure active profile exists in firestore
    if (currentUser) {
      setDoc(doc(db, 'users', currentUser.id), currentUser, { merge: true }).catch(() => {});
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          });
        },
        (err) => {
          console.log('Using default Bengaluru location coordinates.');
        },
        { timeout: 8000 }
      );
    }
  }, []);

  // 2. Real-time Firestore Listeners
  useEffect(() => {
    // Tasks collection listener
    const unsubTasks = onSnapshot(collection(db, 'tasks'), (snapshot) => {
      const taskList: TaskAlert[] = [];
      snapshot.forEach((doc) => {
        taskList.push({ id: doc.id, ...doc.data() } as TaskAlert);
      });
      // Sort with SOS on top, then newest
      taskList.sort((a, b) => {
        if (a.urgency === 'sos' && b.urgency !== 'sos') return -1;
        if (b.urgency === 'sos' && a.urgency !== 'sos') return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      setTasks(taskList);
    }, (error) => {
      console.warn('Firestore tasks listener fallback:', error);
    });

    // Users / Volunteers collection listener
    const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const userList: UserProfile[] = [];
      snapshot.forEach((doc) => {
        userList.push({ id: doc.id, ...doc.data() } as UserProfile);
      });
      setVolunteers(userList);
    }, (error) => {
      console.warn('Firestore users listener fallback:', error);
    });

    // Certificates collection listener
    const unsubCerts = onSnapshot(collection(db, 'certificates'), (snapshot) => {
      const certList: ImpactCertificate[] = [];
      snapshot.forEach((doc) => {
        certList.push({ id: doc.id, ...doc.data() } as ImpactCertificate);
      });
      setCertificates(certList);
    }, (error) => {
      console.warn('Firestore certificates listener fallback:', error);
    });

    return () => {
      unsubTasks();
      unsubUsers();
      unsubCerts();
    };
  }, []);

  // Sync active user to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('savalink_active_user', JSON.stringify(currentUser));
      setActiveRole(currentUser.role);
    }
  }, [currentUser]);

  // Handler: Switch Role
  const handleRoleChange = (newRole: UserRole) => {
    setActiveRole(newRole);
    if (currentUser) {
      const updated = { ...currentUser, role: newRole };
      setCurrentUser(updated);
      // Persist update in firestore
      try {
        setDoc(doc(db, 'users', currentUser.id), { role: newRole }, { merge: true });
      } catch (e) {
        // ignore
      }
    }
  };

  // Handler: Select User Profile
  const handleSelectUser = (user: UserProfile) => {
    setCurrentUser(user);
    setActiveRole(user.role);
    setDoc(doc(db, 'users', user.id), user, { merge: true }).catch(() => {});
  };

  // Handler: Google Sign-In
  const handleGoogleSignIn = async () => {
    try {
      const profile = await signInWithGoogle();
      if (profile) {
        setCurrentUser(profile);
        setActiveRole(profile.role);
      }
    } catch (err) {
      console.error('Google Sign In Error:', err);
    }
  };

  // Handler: Sign Out
  const handleSignOut = async () => {
    await signOutUser();
    localStorage.removeItem('savalink_active_user');
    setCurrentUser(null);
    setIsAuthOpen(true);
  };

  // Handler: Post Task / Need
  const handlePostTask = async (taskData: Omit<TaskAlert, 'id' | 'createdAt' | 'assignedVolunteers' | 'status'>) => {
    const taskId = `task_${Date.now()}`;
    const newTask: TaskAlert = {
      ...taskData,
      id: taskId,
      createdAt: new Date().toISOString(),
      assignedVolunteers: [],
      status: 'open'
    };

    try {
      await setDoc(doc(db, 'tasks', taskId), newTask);
    } catch (err) {
      console.error('Failed to post task to Firestore:', err);
      // Local optimistic fallback
      setTasks(prev => [newTask, ...prev]);
    }
  };

  // Handler: Join Task / Deploy
  const handleJoinTask = async (taskId: string) => {
    if (!currentUser) {
      setIsAuthOpen(true);
      return;
    }

    try {
      const taskRef = doc(db, 'tasks', taskId);
      await setDoc(taskRef, {
        assignedVolunteers: arrayUnion(currentUser.id),
        status: 'in_progress'
      }, { merge: true });

      // Award points & update volunteer count safely with merge
      const userRef = doc(db, 'users', currentUser.id);
      await setDoc(userRef, {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        role: currentUser.role,
        impactPoints: increment(30),
        tasksCompleted: increment(1)
      }, { merge: true });

      // Update local state
      setCurrentUser(prev => prev ? {
        ...prev,
        impactPoints: (prev.impactPoints || 0) + 30,
        tasksCompleted: (prev.tasksCompleted || 0) + 1
      } : null);

      alert(`✅ Deployment Confirmed! You have joined this mission. +30 Impact Points awarded!`);
    } catch (err) {
      console.error('Join task error:', err);
      // Local fallback
      setTasks(prev => prev.map(t => t.id === taskId ? {
        ...t,
        assignedVolunteers: [...(t.assignedVolunteers || []), currentUser.id],
        status: 'in_progress'
      } : t));
    }
  };

  // Handler: Complete Task & Issue AI Certificate
  const handleCompleteTaskAndIssueCert = async (task: TaskAlert) => {
    try {
      // 1. Mark task completed in firestore with merge
      await setDoc(doc(db, 'tasks', task.id), { status: 'completed' }, { merge: true });

      // 2. Generate certificate via Gemini API
      const recipientName = currentUser?.name || 'Dedicated Volunteer';
      const res = await fetch('/api/gemini/certificate-badge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          volunteerName: recipientName,
          taskTitle: task.title,
          ngoName: task.ngoName,
          hoursContributed: 4,
          category: task.category
        })
      });

      const aiData = await res.json();

      const certId = `cert_${Date.now()}`;
      const newCert: ImpactCertificate = {
        id: certId,
        volunteerId: currentUser?.id || 'vol_aarav_01',
        volunteerName: recipientName,
        ngoId: task.ngoId,
        ngoName: task.ngoName,
        taskId: task.id,
        taskTitle: task.title,
        hoursContributed: 4,
        category: task.category,
        aiSummary: aiData.citation || 'Outstanding volunteer service and dedication in critical community emergency.',
        badgeEarned: aiData.badgeEarned || 'Rapid Responder Elite',
        issuedAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'certificates', certId), newCert);

      // Award points and badge to active user with merge
      if (currentUser) {
        const userRef = doc(db, 'users', currentUser.id);
        await setDoc(userRef, {
          id: currentUser.id,
          name: currentUser.name,
          email: currentUser.email,
          role: currentUser.role,
          impactPoints: increment(aiData.impactPointsAwarded || 100),
          badges: arrayUnion(aiData.badgeEarned || 'Rapid Responder')
        }, { merge: true });
      }

      setViewingCertificate(newCert);
    } catch (err) {
      console.error('Complete task error:', err);
    }
  };

  // Handler: Publish Draft from Chatbot
  const handlePublishDraftAlert = async (draft: Partial<TaskAlert>) => {
    const taskId = `task_ai_draft_${Date.now()}`;
    const newTask: TaskAlert = {
      id: taskId,
      title: draft.title || '🚨 Urgent Community Emergency Alert',
      description: draft.description || 'Community volunteer response needed.',
      category: draft.category || 'Disaster Relief',
      urgency: draft.urgency || 'sos',
      volunteersNeeded: draft.volunteersNeeded || 5,
      requiredSkills: draft.requiredSkills || ['First Aid', 'Logistics'],
      address: draft.address || currentUser?.location || 'Bengaluru, Karnataka',
      lat: userCoords.lat + (Math.random() - 0.5) * 0.02,
      lng: userCoords.lng + (Math.random() - 0.5) * 0.02,
      ngoId: currentUser?.id || 'ngo_community_lead',
      ngoName: currentUser?.name || 'SavaLink Community Marshal',
      contactPhone: currentUser?.phone || '+91 80 4123 9999',
      estimatedDuration: draft.estimatedDuration || '3-4 Hours',
      assignedVolunteers: [],
      status: 'open',
      createdAt: new Date().toISOString()
    };

    await setDoc(doc(db, 'tasks', taskId), newTask);
  };

  const sosCount = tasks.filter(t => t.urgency === 'sos' && t.status !== 'completed').length;

  return (
    <div className="min-h-screen bg-[#FDFCF8] text-[#2C2C2C] flex flex-col font-sans selection:bg-[#5A5A40] selection:text-white">
      
      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        activeRole={activeRole}
        onRoleChange={handleRoleChange}
        onOpenAuth={() => setIsAuthOpen(true)}
        onSignOut={handleSignOut}
        onOpenDisasterFeed={() => setIsDisasterFeedOpen(true)}
        onOpenTaskModal={() => setIsTaskModalOpen(true)}
        sosCount={sosCount}
      />

      {/* Main Role-Specific View */}
      <main className="flex-1">
        {activeRole === 'volunteer' ? (
          <VolunteerDashboard
            currentUser={currentUser}
            tasks={tasks.filter(t => t.status !== 'completed')}
            volunteers={volunteers}
            certificates={certificates}
            onJoinTask={handleJoinTask}
            onOpenCertificate={(cert) => setViewingCertificate(cert)}
            userCoords={userCoords}
          />
        ) : (
          <NgoDashboard
            currentUser={currentUser}
            tasks={tasks}
            volunteers={volunteers}
            onOpenPostModal={() => setIsTaskModalOpen(true)}
            onCompleteTaskAndIssueCert={handleCompleteTaskAndIssueCert}
            userCoords={userCoords}
          />
        )}
      </main>

      {/* Modals & Overlays */}
      <TaskPostModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onPostTask={handlePostTask}
        currentUser={currentUser}
        defaultCoords={userCoords}
      />

      <DisasterFeedModal
        isOpen={isDisasterFeedOpen}
        onClose={() => setIsDisasterFeedOpen(false)}
        defaultLocation={currentUser?.location || 'Bengaluru, India'}
        onCreateResponseTask={(preset) => {
          handlePostTask({
            ...preset,
            urgency: 'sos',
            volunteersNeeded: 10,
            requiredSkills: ['Disaster Relief', 'First Aid', 'Logistics'],
            lat: userCoords.lat,
            lng: userCoords.lng,
            ngoId: currentUser?.id || 'ngo_disaster_ops',
            ngoName: currentUser?.name || 'Disaster Response Taskforce',
            contactPhone: '+91 80 4123 9999',
            estimatedDuration: '6 Hours'
          });
        }}
      />

      <CertificateModal
        certificate={viewingCertificate}
        onClose={() => setViewingCertificate(null)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSelectUser={handleSelectUser}
        onGoogleSignIn={handleGoogleSignIn}
        currentUserId={currentUser?.id}
      />

      {/* Conversational & Voice Chat Intake Widget */}
      <ChatbotWidget
        currentUser={currentUser}
        onPublishDraftAlert={handlePublishDraftAlert}
        userLocation={currentUser?.location || 'Bengaluru, India'}
      />

    </div>
  );
}
