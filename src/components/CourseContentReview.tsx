import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Folder, FileText, ChevronRight, ChevronDown,
    MessageSquare, ShieldCheck, Play, ArrowRight, X
} from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import * as Tooltip from '@radix-ui/react-tooltip';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: (string | undefined | null | false)[]) {
    return twMerge(clsx(inputs));
}

// Custom Tooltip Provider Component
const CustomTooltip = ({ children, content }: { children: React.ReactNode, content: string }) => {
    return (
        <Tooltip.Provider delayDuration={200}>
            <Tooltip.Root>
                <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
                <Tooltip.Portal>
                    <Tooltip.Content
                        className="z-50 rounded-md bg-slate-900 px-3 py-1.5 text-xs text-white shadow-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 font-mono"
                        sideOffset={4}
                    >
                        {content}
                        <Tooltip.Arrow className="fill-slate-900" />
                    </Tooltip.Content>
                </Tooltip.Portal>
            </Tooltip.Root>
        </Tooltip.Provider>
    );
};

// Tree Node Types and Mock Data
type TreeNode = {
    id: string;
    name: string;
    type: 'folder' | 'file';
    note?: string;
    children?: TreeNode[];
};

const treeData: TreeNode[] = [
    {
        id: 'm1',
        name: 'Module 1: Introduction',
        type: 'folder',
        children: [
            {
                id: 't1',
                name: 'Topic 1.1: Basics',
                type: 'folder',
                children: [
                    {
                        id: 'st1',
                        name: 'Sub-topic: Definitions',
                        type: 'folder',
                        note: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed diam nonon nibh',
                        children: [{ id: 'r1', name: 'Resources', type: 'file' }]
                    },
                    {
                        id: 'st_topic1',
                        name: 'Sub-topic: Topic 1',
                        type: 'folder',
                        note: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed diam nonon nibh',
                        children: [{ id: 'r2', name: 'Resources', type: 'file' }]
                    },
                    { id: 'st_topic2', name: 'Sub-topic: Topic 2', type: 'folder' },
                    { id: 'st_topic3', name: 'Sub-topic: Topic 3', type: 'folder' },
                    { id: 'st_topic4', name: 'Sub-topic: Topic 4', type: 'folder' },
                ]
            }
        ]
    }
];

export default function CourseContentReview() {
    const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['m1', 't1']));
    const [selectedNode, setSelectedNode] = useState<string>('st1');
    const [flaggedNodes, setFlaggedNodes] = useState<Set<string>>(new Set());

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [revisionCount, setRevisionCount] = useState(0);
    const [feedbackText, setFeedbackText] = useState('');

    const [isApproved, setIsApproved] = useState(false);
    const [isPublished, setIsPublished] = useState(false);
    const [showToast, setShowToast] = useState(false);

    const toggleNode = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const newExpanded = new Set(expandedNodes);
        if (newExpanded.has(id)) {
            newExpanded.delete(id);
        } else {
            newExpanded.add(id);
        }
        setExpandedNodes(newExpanded);
    };

    const handleSelectNode = (id: string) => {
        setSelectedNode(id);
    };

    const handleRequestRevision = () => {
        setIsModalOpen(true);
    };

    const submitRevision = () => {
        if (!feedbackText.trim()) return;

        // Flag current node
        setFlaggedNodes(prev => new Set(prev).add(selectedNode));
        setRevisionCount(prev => prev + 1);
        setIsModalOpen(false);
        setFeedbackText('');
    };

    const handleApprove = () => {
        setIsApproved(true);
    };

    const handlePublish = () => {
        setIsPublished(true);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
    };

    const renderTree = (nodes: TreeNode[], level = 0) => {
        return nodes.map(node => {
            const isExpanded = expandedNodes.has(node.id);
            const isSelected = selectedNode === node.id;
            const isFlagged = flaggedNodes.has(node.id);
            const hasChildren = node.children && node.children.length > 0;

            return (
                <div key={node.id} className="w-full">
                    <div
                        className={cn(
                            "flex items-center group cursor-pointer py-1.5 px-2 text-sm transition-all duration-150 border-l-4",
                            isSelected ? "bg-red-50 border-red-600" : "border-transparent hover:bg-slate-50",
                            level > 0 && !isSelected && "ml-4 border-l border-slate-200 pl-2" // Hierarchy line
                        )}
                        style={{ paddingLeft: `${level * 16 + 8}px` }}
                        onClick={() => handleSelectNode(node.id)}
                    >
                        {/* Expand/Collapse Icon */}
                        {hasChildren ? (
                            <button
                                onClick={(e) => toggleNode(node.id, e)}
                                className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-slate-600 mr-1"
                            >
                                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </button>
                        ) : (
                            <div className="w-5 h-5 mr-1" /> // Spacer
                        )}

                        {/* File/Folder Icon */}
                        {node.type === 'folder' ? (
                            <Folder size={16} className={cn("mr-2", isSelected ? "text-slate-800" : "text-slate-500")} />
                        ) : (
                            <FileText size={16} className={cn("mr-2", isSelected ? "text-slate-800" : "text-slate-500")} />
                        )}

                        {/* Node Name */}
                        <span className={cn("font-mono flex-1 truncate", isSelected ? "font-medium text-slate-900" : "text-slate-600")}>
                            {node.name}
                        </span>

                        {/* Flag Badge (Von Restorff Effect) */}
                        {isFlagged && (
                            <MessageSquare size={14} className="text-red-500 ml-2 animate-in zoom-in" />
                        )}
                    </div>

                    {/* Note inside node if expanded */}
                    {node.note && isExpanded && (
                        <div className="pl-12 pr-4 py-2 font-sans text-xs text-slate-500">
                            <span className="font-mono font-medium text-slate-700 block mb-1 hover:text-red-900 transition-colors">Note:</span>
                            {node.note}
                        </div>
                    )}

                    {/* Children with Framer Motion AnimatePresence */}
                    <AnimatePresence initial={false}>
                        {hasChildren && isExpanded && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.25, ease: "easeInOut" }}
                                className="overflow-hidden relative"
                            >
                                {/* Vertical line connecting children */}
                                <div className="absolute left-[22px] top-0 bottom-0 w-px bg-slate-200" />
                                {renderTree(node.children!, level + 1)}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            );
        });
    };

    return (
        <div
            className="min-h-screen relative flex flex-col pt-8 pb-32"
            style={{
                backgroundColor: '#f4f3f0',
                backgroundImage: `
          radial-gradient(circle at top left, rgba(235, 215, 190, 0.4) 0%, rgba(244, 243, 240, 0) 60%),
          radial-gradient(rgba(209, 208, 204, 0.6) 1px, transparent 1px)
        `,
                backgroundSize: '100% 100%, 24px 24px'
            }}
        >
            {/* Header Bar */}
            <header className="px-8 pb-6 flex items-start justify-between">
                <div>
                    <h1 className="font-serif text-3xl font-semibold text-slate-900 mb-1">Course Content Review</h1>
                    <p className="font-sans text-sm text-slate-500 mb-4">Final validation — you have full creative authority</p>

                    {/* Breadcrumbs */}
                    <div className="flex items-center text-xs font-mono text-slate-500 space-x-2">
                        <span>Dashboard</span>
                        <span className="text-slate-300">/</span>
                        <span>Courses</span>
                        <span className="text-slate-300">/</span>
                        <span>Introduction</span>
                        <span className="text-slate-300">/</span>
                        <span>Topic 1.1</span>
                        <span className="text-slate-300">/</span>
                        <span className="text-slate-800 font-medium">Sub-topic: Definitions</span>
                    </div>
                </div>

                {/* Executive Verified Badge */}
                <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-green-200 shadow-[0_0_15px_rgba(34,197,94,0.15)]">
                    <ShieldCheck size={16} className="text-green-600" />
                    <span className="font-sans text-xs font-semibold text-green-700">Executive Verified</span>
                </div>
            </header>

            {/* Main Split Layout */}
            <main className="flex-1 max-w-[1400px] w-full mx-auto px-8 flex gap-6 items-stretch">

                {/* Left Panel */}
                <div className="w-[320px] bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                    <div className="px-4 py-3 bg-slate-100 border-b border-slate-200">
                        <h2 className="font-serif text-[15px] font-semibold text-slate-800 text-center">Original Blueprint Requirements</h2>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 scrollbar-thin">
                        {renderTree(treeData)}
                    </div>
                </div>

                {/* Center Connector */}
                <div className="flex items-center justify-center w-8">
                    <div className="w-8 h-8 rounded-full bg-slate-200 border-2 border-slate-300 flex items-center justify-center text-slate-500">
                        <ArrowRight size={16} />
                    </div>
                </div>

                {/* Right Panel */}
                <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                    <div className="px-4 py-3 bg-slate-100 border-b border-slate-200">
                        <h2 className="font-serif text-[15px] font-semibold text-slate-800 text-center">Talent Cloud Created Content</h2>
                    </div>

                    {/* Tabs */}
                    <Tabs.Root defaultValue="video" className="flex-1 flex flex-col">
                        <Tabs.List className="flex w-full border-b border-slate-200 px-6 mt-4 gap-8">
                            <Tabs.Trigger
                                value="video"
                                className="pb-3 text-sm font-sans font-medium text-slate-500 data-[state=active]:text-slate-900 relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 data-[state=active]:after:bg-slate-900 hover:text-slate-700 transition-colors"
                            >
                                Video
                            </Tabs.Trigger>
                            <Tabs.Trigger
                                value="tasks"
                                className="pb-3 text-sm font-sans font-medium text-slate-500 data-[state=active]:text-slate-900 relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 data-[state=active]:after:bg-slate-900 hover:text-slate-700 transition-colors"
                            >
                                Tasks
                            </Tabs.Trigger>
                            <Tabs.Trigger
                                value="quiz"
                                className="pb-3 text-sm font-sans font-medium text-slate-500 data-[state=active]:text-slate-900 relative after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 data-[state=active]:after:bg-slate-900 hover:text-slate-700 transition-colors"
                            >
                                Quiz
                            </Tabs.Trigger>
                        </Tabs.List>

                        <Tabs.Content value="video" className="flex-1 p-6 relative">
                            {/* Alert if newly flagged */}
                            <AnimatePresence>
                                {flaggedNodes.has(selectedNode) && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="mb-6 mx-auto w-full bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-lg flex items-center font-sans text-sm shadow-sm"
                                    >
                                        <MessageSquare size={16} className="mr-2" />
                                        Revision sent to Talent Cloud. We'll notify you when it's updated.
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Video Player Placeholder */}
                            <div className="w-full bg-slate-100 border border-slate-200 rounded-xl overflow-hidden shadow-inner mb-6">
                                <div className="h-[260px] flex items-center justify-center bg-slate-800 relative group">
                                    <button className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white group-hover:bg-white/30 transition-colors">
                                        <Play size={24} className="ml-1" />
                                    </button>
                                    {/* Subtle video overlay gradient */}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
                                </div>

                                {/* Custom Scrubber */}
                                <div className="p-4 bg-white border-t border-slate-200 flex flex-col gap-2 relative">
                                    <div className="flex justify-between text-xs font-mono text-slate-500 mb-1">
                                        <span>0:45</span>
                                        <span>3:42</span>
                                    </div>

                                    {/* Scrubber Bar */}
                                    <div className="h-2 w-full bg-slate-200 rounded-full cursor-pointer relative flex items-center group">
                                        {/* Played Portion (0-45%) */}
                                        <div className="h-full bg-slate-500 rounded-l-full absolute left-0" style={{ width: '45%' }} />

                                        {/* Handle */}
                                        <div className="w-3 h-3 bg-slate-700 rounded-full absolute top-1/2 -mt-1.5 shadow-sm group-hover:scale-125 transition-transform" style={{ left: '45%' }} />

                                        {/* Zeigarnik Effect Segment (45-65%) */}
                                        <CustomTooltip content="Revision Needed: 0:45 – 1:15">
                                            <motion.div
                                                animate={{ opacity: [1, 0.4, 1] }}
                                                transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                                                className="h-full bg-red-500 absolute cursor-help group/segment border-y border-red-600/20"
                                                style={{ left: '45%', width: '20%' }}
                                            >
                                                {/* Pin tooltip icon */}
                                                <div className="absolute -top-7 left-1/2 -ml-[9px] text-red-500 drop-shadow-sm opacity-0 group-hover/segment:opacity-100 transition-opacity">
                                                    <MessageSquare size={18} fill="white" className="stroke-red-500" />
                                                    <div className="w-0.5 h-2 bg-red-400 mx-auto -mt-1" />
                                                </div>
                                            </motion.div>
                                        </CustomTooltip>
                                    </div>
                                </div>
                            </div>

                            {/* Tasks / Quiz Mock Data Below */}
                            <div className="flex gap-6 mt-10">
                                <div className="flex-1 space-y-4">
                                    <h3 className="font-serif font-medium text-slate-900 border-b border-slate-200 pb-2">Headered Task</h3>
                                    <div className="space-y-2 font-sans text-sm text-slate-600">
                                        <div className="h-3 bg-slate-100 rounded-full w-full"></div>
                                        <div className="h-3 bg-slate-100 rounded-full w-5/6"></div>
                                        <div className="h-3 bg-slate-100 rounded-full w-3/4"></div>
                                        <ul className="list-disc pl-5 space-y-1 py-2">
                                            <li className="h-2 bg-slate-200 rounded-full w-1/2 mt-2"></li>
                                            <li className="h-2 bg-slate-200 rounded-full w-2/3 mt-2"></li>
                                        </ul>
                                    </div>
                                </div>

                                <div className="w-[280px] bg-white border border-slate-200 rounded-xl shadow-sm p-4 relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 w-16 h-16 bg-red-50 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
                                    <div className="flex justify-between items-start mb-3">
                                        <h3 className="font-sans font-medium text-slate-800">Quiz</h3>
                                        <MessageSquare size={16} className="text-red-400 relative z-10" />
                                    </div>
                                    <div className="w-12 h-1 bg-red-200 rounded-full mb-4"></div>

                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full border border-slate-300"></div>
                                            <div className="h-2 bg-slate-100 rounded-full flex-1"></div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full border border-slate-300"></div>
                                            <div className="h-2 bg-slate-100 rounded-full flex-1"></div>
                                        </div>
                                    </div>

                                    <div className="mt-6 flex justify-end">
                                        <div className="px-4 py-1.5 bg-slate-100 text-slate-500 text-xs font-sans rounded border border-slate-200">Quiz</div>
                                    </div>
                                </div>
                            </div>
                        </Tabs.Content>

                        <Tabs.Content value="tasks" className="p-6">
                            <p className="font-sans text-slate-500 text-sm italic">Task content placeholder...</p>
                        </Tabs.Content>

                        <Tabs.Content value="quiz" className="p-6">
                            <p className="font-sans text-slate-500 text-sm italic">Quiz content placeholder...</p>
                        </Tabs.Content>

                    </Tabs.Root>
                </div>
            </main>

            {/* Action Footer */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.03)] z-40 transform transition-all duration-300">
                <div className="max-w-[1400px] w-full mx-auto px-8 py-4">
                    <AnimatePresence mode="wait">
                        {!isApproved ? (
                            <motion.div
                                key="default"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="flex items-center justify-end gap-3"
                            >
                                <button
                                    className="font-sans text-sm font-medium text-slate-500 px-5 py-2 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-200"
                                >
                                    Back to Dashboard
                                </button>

                                <button
                                    onClick={handleRequestRevision}
                                    className="font-sans text-sm font-medium text-slate-700 px-6 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors shadow-sm relative group"
                                >
                                    Request Revision
                                    {/* Revision Count Badge (Von Restorff Effect) */}
                                    <AnimatePresence>
                                        {revisionCount > 0 && (
                                            <motion.div
                                                key={revisionCount}
                                                initial={{ scale: 1.4, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                transition={{ duration: 0.3, type: "spring", stiffness: 300, damping: 15 }}
                                                className="absolute -top-2.5 -right-2.5 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center shadow-sm border-2 border-white"
                                            >
                                                {revisionCount}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </button>

                                <button
                                    onClick={handleApprove}
                                    className="font-sans text-sm font-medium text-white px-8 py-2 bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors shadow-sm"
                                >
                                    Approve Content
                                </button>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="approved"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3 }}
                                className="w-full flex justify-end"
                            >
                                <button
                                    onClick={handlePublish}
                                    className="w-full sm:w-auto px-12 py-4 bg-slate-900 text-white font-black text-sm tracking-widest uppercase rounded-xl hover:bg-slate-800 hover:-translate-y-0.5 transition-all shadow-md active:translate-y-0"
                                >
                                    Approve & Publish As Final, Ready Course ✓
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Contextual Revision Modal (Law of Common Region) */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-auto">
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
                            onClick={() => setIsModalOpen(false)}
                        />

                        {/* Modal Form */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.92, y: 16 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 8 }}
                            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                            className="relative w-full max-w-lg mx-4 bg-white/80 backdrop-blur-md border border-white/60 shadow-2xl rounded-2xl flex flex-col overflow-hidden"
                        >
                            {/* Red Top Accent */}
                            <div className="h-1 w-full bg-red-600" />

                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h2 className="font-serif text-2xl font-semibold text-slate-900 mb-1">Request Revision</h2>
                                        <p className="font-mono text-sm text-slate-500">Video Section 0:45 – 1:15</p>
                                    </div>
                                    <button
                                        onClick={() => setIsModalOpen(false)}
                                        className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>

                                <textarea
                                    autoFocus
                                    value={feedbackText}
                                    onChange={(e) => setFeedbackText(e.target.value)}
                                    placeholder="Describe the discrepancy and desired adjustment..."
                                    className="w-full h-32 p-3 font-sans text-sm text-slate-700 bg-white/50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none resize-none placeholder:text-slate-400 mb-6 shadow-inner"
                                />

                                <div className="flex justify-end gap-3">
                                    <button
                                        onClick={() => setIsModalOpen(false)}
                                        className="px-4 py-2 font-sans text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors border border-transparent"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={submitRevision}
                                        disabled={!feedbackText.trim()}
                                        className="px-5 py-2 font-sans text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                                    >
                                        Send Feedback to Talent Cloud
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Success Toast */}
            <AnimatePresence>
                {showToast && (
                    <motion.div
                        initial={{ opacity: 0, x: 50, y: 0 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        transition={{ duration: 0.35, type: "spring", stiffness: 400, damping: 25 }}
                        className="fixed bottom-24 right-8 z-50 bg-green-600 text-white px-5 py-3 rounded-xl shadow-lg font-sans text-sm font-medium flex items-center gap-2"
                    >
                        Course Published Successfully <span className="text-lg">🎉</span>
                    </motion.div>
                )}
            </AnimatePresence>

        </div>
    );
}
