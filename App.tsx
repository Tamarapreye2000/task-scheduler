
import React, { useState, useCallback } from 'react';
import { Member, Task, Schedule, Priority } from './types';
import { generateSchedule } from './services/geminiService';
import { PlusIcon, TrashIcon, SparklesIcon, UsersIcon, ClipboardIcon } from './components/Icons';

const App: React.FC = () => {
  const [members, setMembers] = useState<Member[]>([
    { id: '1', name: 'Alice Smith', skills: ['React', 'UI/UX'], availability: 8 },
    { id: '2', name: 'Bob Jones', skills: ['Node.js', 'Database'], availability: 6 },
  ]);

  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', title: 'Design Dashboard', description: 'Create wireframes for the new dashboard', priority: 'High', estimatedHours: 4, requiredSkills: ['UI/UX'] },
    { id: '2', title: 'API Integration', description: 'Connect the frontend to the backend services', priority: 'Medium', estimatedHours: 6, requiredSkills: ['Node.js'] },
  ]);

  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberSkills, setNewMemberSkills] = useState('');
  
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskHours, setNewTaskHours] = useState(4);
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('Medium');

  const handleAddMember = () => {
    if (!newMemberName) return;
    const member: Member = {
      id: Date.now().toString(),
      name: newMemberName,
      skills: newMemberSkills.split(',').map(s => s.trim()).filter(Boolean),
      availability: 8
    };
    setMembers([...members, member]);
    setNewMemberName('');
    setNewMemberSkills('');
  };

  const handleRemoveMember = (id: string) => {
    setMembers(members.filter(m => m.id !== id));
  };

  const handleAddTask = () => {
    if (!newTaskTitle) return;
    const task: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      description: '',
      priority: newTaskPriority,
      estimatedHours: newTaskHours,
      requiredSkills: []
    };
    setTasks([...tasks, task]);
    setNewTaskTitle('');
  };

  const handleRemoveTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const runScheduleAI = async () => {
    if (members.length === 0 || tasks.length === 0) {
      alert("Please add members and tasks first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await generateSchedule(members, tasks);
      setSchedule(result);
    } catch (err: any) {
      setError(err.message || "Failed to generate schedule.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto">
      <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-indigo-900 tracking-tight">TeamSync AI</h1>
          <p className="text-slate-500 mt-1">Smart workload distribution for your team.</p>
        </div>
        <button 
          onClick={runScheduleAI}
          disabled={loading}
          className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all shadow-lg active:scale-95 ${loading ? 'bg-slate-300 cursor-not-allowed text-slate-500' : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-indigo-200'}`}
        >
          {loading ? (
            <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
          ) : <SparklesIcon />}
          {loading ? 'Thinking...' : 'Generate Smart Schedule'}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Members Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit">
          <div className="flex items-center gap-2 mb-6">
            <UsersIcon />
            <h2 className="text-xl font-bold">Team Members</h2>
          </div>
          
          <div className="space-y-4 mb-6">
            {members.map(member => (
              <div key={member.id} className="group flex justify-between items-center p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                <div>
                  <h3 className="font-semibold text-slate-800">{member.name}</h3>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {member.skills.map((s, i) => (
                      <span key={i} className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-md">{s}</span>
                    ))}
                  </div>
                </div>
                <button onClick={() => handleRemoveMember(member.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  <TrashIcon />
                </button>
              </div>
            ))}
          </div>

          <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
            <h3 className="text-sm font-semibold text-indigo-900 mb-3">Add New Member</h3>
            <div className="grid grid-cols-1 gap-3">
              <input 
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                placeholder="Name (e.g. Charlie Brown)" 
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <input 
                value={newMemberSkills}
                onChange={(e) => setNewMemberSkills(e.target.value)}
                placeholder="Skills (comma separated, e.g. QA, Writing)" 
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button 
                onClick={handleAddMember}
                className="w-full flex justify-center items-center gap-2 bg-white text-indigo-600 border border-indigo-600 font-semibold py-2 rounded-lg hover:bg-indigo-50 transition-colors"
              >
                <PlusIcon /> Add Member
              </button>
            </div>
          </div>
        </div>

        {/* Tasks Section */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit">
          <div className="flex items-center gap-2 mb-6">
            <ClipboardIcon />
            <h2 className="text-xl font-bold">Task Queue</h2>
          </div>

          <div className="space-y-4 mb-6">
            {tasks.map(task => (
              <div key={task.id} className="group flex justify-between items-start p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-slate-800">{task.title}</h3>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                      task.priority === 'High' ? 'bg-red-100 text-red-600' :
                      task.priority === 'Medium' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">{task.estimatedHours}h estimate</p>
                </div>
                <button onClick={() => handleRemoveTask(task.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  <TrashIcon />
                </button>
              </div>
            ))}
          </div>

          <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100">
            <h3 className="text-sm font-semibold text-emerald-900 mb-3">Add New Task</h3>
            <div className="grid grid-cols-1 gap-3">
              <input 
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Task Title (e.g. Fix Login Bug)" 
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <div className="flex gap-2">
                <select 
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value as Priority)}
                  className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
                <input 
                  type="number"
                  value={newTaskHours}
                  onChange={(e) => setNewTaskHours(Number(e.target.value))}
                  placeholder="Hours" 
                  className="w-24 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none"
                />
              </div>
              <button 
                onClick={handleAddTask}
                className="w-full flex justify-center items-center gap-2 bg-white text-emerald-600 border border-emerald-600 font-semibold py-2 rounded-lg hover:bg-emerald-50 transition-colors"
              >
                <PlusIcon /> Add Task
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-50 text-red-600 border border-red-200 rounded-xl text-center font-medium">
          {error}
        </div>
      )}

      {/* Results Section */}
      {schedule && (
        <div className="bg-indigo-900 text-white p-8 rounded-3xl shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500 mb-12">
          <div className="flex items-center gap-3 mb-6">
            <SparklesIcon />
            <h2 className="text-2xl font-bold">Generated AI Schedule</h2>
          </div>
          
          <div className="mb-8 p-4 bg-indigo-800/50 rounded-2xl border border-indigo-700 italic text-indigo-100">
            "{schedule.summary}"
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.map(member => {
              const memberAssignments = schedule.assignments.filter(a => a.memberId === member.id);
              return (
                <div key={member.id} className="bg-white/10 p-5 rounded-2xl border border-white/10 backdrop-blur-sm">
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2 border-b border-white/10 pb-2">
                    <span className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-sm">{member.name[0]}</span>
                    {member.name}
                  </h3>
                  <div className="space-y-4">
                    {memberAssignments.length > 0 ? (
                      memberAssignments.map((assignment, idx) => {
                        const task = tasks.find(t => t.id === assignment.taskId);
                        return (
                          <div key={idx} className="bg-white p-4 rounded-xl text-slate-900 shadow-sm border-l-4 border-indigo-500">
                            <h4 className="font-bold text-lg mb-1">{task?.title || 'Unknown Task'}</h4>
                            <p className="text-xs text-slate-500 font-medium mb-2 uppercase tracking-wide">
                              {task?.estimatedHours} hours • {task?.priority} Priority
                            </p>
                            <p className="text-sm text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100">
                              <span className="font-semibold text-indigo-600">AI Reasoning:</span> {assignment.reasoning}
                            </p>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-indigo-300 text-sm italic">No tasks assigned to this member in this cycle.</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!schedule && !loading && members.length > 0 && tasks.length > 0 && (
        <div className="flex flex-col items-center justify-center py-20 bg-slate-100 rounded-3xl border-2 border-dashed border-slate-200 opacity-50">
          <SparklesIcon />
          <p className="mt-4 font-medium text-slate-600">Add your team and tasks, then click generate!</p>
        </div>
      )}
    </div>
  );
};

export default App;
