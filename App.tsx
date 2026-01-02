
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
          className={`flex items-center gap-2 px-6 py-4 rounded-full font-bold transition-all shadow-xl active:scale-95 ${loading ? 'bg-slate-300 cursor-not-allowed text-slate-500' : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-indigo-300/50'}`}
        >
          {loading ? (
            <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
          ) : <SparklesIcon />}
          {loading ? 'Optimizing Schedule...' : 'Generate AI Schedule'}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Members Section */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col h-full">
          <div className="flex items-center gap-2 mb-6">
            <UsersIcon />
            <h2 className="text-xl font-bold text-slate-800">Team Members</h2>
          </div>
          
          <div className="space-y-3 mb-8 flex-grow">
            {members.map(member => (
              <div key={member.id} className="group flex justify-between items-center p-4 bg-slate-50/80 rounded-2xl hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200">
                <div>
                  <h3 className="font-semibold text-slate-800">{member.name}</h3>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {member.skills.map((s, i) => (
                      <span key={i} className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-lg">{s}</span>
                    ))}
                  </div>
                </div>
                <button onClick={() => handleRemoveMember(member.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all transform hover:scale-110">
                  <TrashIcon />
                </button>
              </div>
            ))}
            {members.length === 0 && (
              <div className="py-12 text-center text-slate-400 border-2 border-dashed border-slate-100 rounded-2xl">
                No team members added yet.
              </div>
            )}
          </div>

          <div className="p-6 bg-indigo-50 rounded-2xl border-2 border-indigo-200 shadow-sm">
            <h3 className="text-sm font-bold text-indigo-900 mb-4 flex items-center gap-2">
              <PlusIcon /> Add New Member
            </h3>
            <div className="grid grid-cols-1 gap-3">
              <input 
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                placeholder="Full Name" 
                className="w-full px-4 py-2.5 rounded-xl border-2 border-indigo-100 focus:border-indigo-500 focus:outline-none bg-white text-slate-800 placeholder:text-slate-400 transition-colors"
              />
              <input 
                value={newMemberSkills}
                onChange={(e) => setNewMemberSkills(e.target.value)}
                placeholder="Skills (e.g. Design, Python)" 
                className="w-full px-4 py-2.5 rounded-xl border-2 border-indigo-100 focus:border-indigo-500 focus:outline-none bg-white text-slate-800 placeholder:text-slate-400 transition-colors"
              />
              <button 
                onClick={handleAddMember}
                className="w-full flex justify-center items-center gap-2 bg-indigo-600 text-white font-bold py-2.5 rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all active:scale-95"
              >
                Add Member
              </button>
            </div>
          </div>
        </div>

        {/* Tasks Section */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col h-full">
          <div className="flex items-center gap-2 mb-6">
            <ClipboardIcon />
            <h2 className="text-xl font-bold text-slate-800">Task Queue</h2>
          </div>

          <div className="space-y-3 mb-8 flex-grow">
            {tasks.map(task => (
              <div key={task.id} className="group flex justify-between items-start p-4 bg-slate-50/80 rounded-2xl hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-slate-800">{task.title}</h3>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-lg ${
                      task.priority === 'High' ? 'bg-red-100 text-red-600' :
                      task.priority === 'Medium' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 font-medium">{task.estimatedHours}h estimate</p>
                </div>
                <button onClick={() => handleRemoveTask(task.id)} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all transform hover:scale-110">
                  <TrashIcon />
                </button>
              </div>
            ))}
            {tasks.length === 0 && (
              <div className="py-12 text-center text-slate-400 border-2 border-dashed border-slate-100 rounded-2xl">
                No tasks in the queue.
              </div>
            )}
          </div>

          <div className="p-6 bg-emerald-50 rounded-2xl border-2 border-emerald-200 shadow-sm">
            <h3 className="text-sm font-bold text-emerald-900 mb-4 flex items-center gap-2">
              <PlusIcon /> Add New Task
            </h3>
            <div className="grid grid-cols-1 gap-3">
              <input 
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="What needs to be done?" 
                className="w-full px-4 py-2.5 rounded-xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-white text-slate-800 placeholder:text-slate-400 transition-colors"
              />
              <div className="flex gap-3">
                <select 
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value as Priority)}
                  className="flex-1 px-4 py-2.5 rounded-xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-white font-medium text-slate-700"
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
                <div className="relative w-28">
                  <input 
                    type="number"
                    value={newTaskHours}
                    onChange={(e) => setNewTaskHours(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-white text-slate-800"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 uppercase">Hrs</span>
                </div>
              </div>
              <button 
                onClick={handleAddTask}
                className="w-full flex justify-center items-center gap-2 bg-emerald-600 text-white font-bold py-2.5 rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-200 transition-all active:scale-95"
              >
                Add Task
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-8 p-4 bg-red-50 text-red-600 border-2 border-red-100 rounded-2xl text-center font-bold animate-pulse">
          {error}
        </div>
      )}

      {/* Results Section */}
      {schedule && (
        <div className="bg-indigo-900 text-white p-8 rounded-[2.5rem] shadow-2xl animate-in fade-in slide-in-from-bottom-6 duration-700 mb-12">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md">
              <SparklesIcon />
            </div>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">AI Optimization Results</h2>
              <p className="text-indigo-200/70 text-sm">Powered by Gemini-3-Flash</p>
            </div>
          </div>
          
          <div className="mb-10 p-6 bg-white/10 rounded-[1.5rem] border border-white/10 backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-400"></div>
            <p className="italic text-indigo-50 text-lg leading-relaxed font-medium">
              "{schedule.summary}"
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.map(member => {
              const memberAssignments = schedule.assignments.filter(a => a.memberId === member.id);
              return (
                <div key={member.id} className="bg-white/5 p-6 rounded-[2rem] border border-white/10 flex flex-col hover:bg-white/[0.08] transition-all">
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-3 border-b border-white/5 pb-4">
                    <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-lg font-black shadow-lg">
                      {member.name[0]}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-white">{member.name}</span>
                      <span className="text-[10px] text-indigo-300 uppercase font-bold tracking-widest">{memberAssignments.length} Tasks Assigned</span>
                    </div>
                  </h3>
                  <div className="space-y-5">
                    {memberAssignments.length > 0 ? (
                      memberAssignments.map((assignment, idx) => {
                        const task = tasks.find(t => t.id === assignment.taskId);
                        return (
                          <div key={idx} className="bg-white p-5 rounded-2xl text-slate-900 shadow-xl border-l-4 border-indigo-500 group/task hover:translate-y-[-2px] transition-all">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-bold text-lg leading-tight group-hover/task:text-indigo-600 transition-colors">{task?.title || 'Unknown Task'}</h4>
                              <span className={`text-[9px] uppercase font-black px-2 py-0.5 rounded-md ${
                                task?.priority === 'High' ? 'bg-red-50 text-red-600' : 'bg-indigo-50 text-indigo-600'
                              }`}>
                                {task?.priority}
                              </span>
                            </div>
                            <div className="flex gap-2 text-[10px] font-bold text-slate-400 mb-3 uppercase tracking-tighter">
                              <span>{task?.estimatedHours}h Duration</span>
                              <span>•</span>
                              <span>Reasoning Below</span>
                            </div>
                            <div className="text-sm text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 font-medium italic">
                              {assignment.reasoning}
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 opacity-40">
                        <p className="text-indigo-200 text-sm font-medium">Optimal load: No tasks</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!schedule && !loading && members.length > 0 && tasks.length > 0 && (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[2.5rem] border-4 border-dashed border-slate-100">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-6">
            <SparklesIcon />
          </div>
          <p className="font-bold text-slate-400 text-lg">Ready for optimization</p>
          <p className="text-slate-300 text-sm mt-1">Click the button in the header to distribute tasks.</p>
        </div>
      )}
    </div>
  );
};

export default App;
