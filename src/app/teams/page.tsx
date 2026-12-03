'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useListTeamsQuery } from '@/store/api/teamsApi';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/common/Card';
import { CardSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { getInitials } from '@/lib/utils';
import { Users, Plus, ArrowRight, Search, ShieldCheck } from 'lucide-react';

export default function TeamsListPage() {
  const [search, setSearch] = useState('');
  const { data: teamsData, isLoading } = useListTeamsQuery();

  const teams = teamsData?.items || [];
  const filteredTeams = teams.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase()) ||
    t.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A]">
        <Header
          title="My Teams"
          rightAction={
            <Link
              href="/teams/create"
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#5528F5] to-[#7547FF] text-white text-xs font-bold flex items-center space-x-1.5 shadow-[0_4px_16px_rgba(85,40,245,0.4)]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>New Team</span>
            </Link>
          }
        />

        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-6">
          {/* Header intro */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">Teams & Workspaces</h2>
              <p className="text-xs text-[#A6B1D0] mt-0.5">Manage cross-functional squads, engineers, and access</p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#A6B1D0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search teams..."
                className="w-full bg-[#0D1228] border border-[#252F55] text-white text-xs rounded-xl pl-9 pr-3.5 py-2 placeholder-[#64748B] focus:border-[#7547FF] outline-none transition-all"
              />
            </div>
          </div>

          {/* Teams Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : filteredTeams.length === 0 ? (
            <EmptyState
              icon={<Users className="w-8 h-8" />}
              title="No teams found"
              description="Get started by creating your first engineering team to collaborate on tasks."
              actionLabel="Create Team"
              onAction={() => (window.location.href = '/teams/create')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTeams.map((team) => {
                const leader = team.members?.find((m) => m.team_role === 'leader');
                const membersCount = team.members?.length || 0;

                return (
                  <Link
                    key={team.id}
                    href={`/teams/${team.id}`}
                    className="bg-[#141B35] hover:bg-[#192343] border border-[#252F55] hover:border-[#7547FF]/50 rounded-2xl p-5 transition-all duration-200 flex flex-col justify-between group shadow-md"
                  >
                    <div>
                      {/* Top Team Ribbon */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center text-white shadow-md">
                          <Users className="w-5 h-5" />
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#0D1228] border border-[#252F55] text-[11px] font-bold text-[#A6B1D0]">
                          {membersCount} {membersCount === 1 ? 'member' : 'members'}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-white group-hover:text-[#C8BFFF] transition-colors truncate">
                        {team.name}
                      </h3>
                      <p className="text-xs text-[#A6B1D0] line-clamp-2 mt-1 leading-relaxed">
                        {team.description || 'No team description configured.'}
                      </p>
                    </div>

                    {/* Footer Info */}
                    <div className="pt-4 mt-4 border-t border-[#252F55]/60 flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        {leader && leader.user ? (
                          <div className="flex items-center space-x-1.5 text-[#A6B1D0]">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#9B7BFF]" />
                            <span className="text-[11px] font-semibold text-white truncate max-w-[100px]">
                              {leader.user.first_name} {leader.user.last_name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#64748B]">Lead: Not Assigned</span>
                        )}
                      </div>

                      <span className="text-xs font-semibold text-[#9B7BFF] group-hover:translate-x-1 transition-transform inline-flex items-center space-x-1">
                        <span>Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
