import { createApi, type BaseQueryFn } from '@reduxjs/toolkit/query/react';
import type { Method } from 'axios';
import { apiClient } from '../client';
import { errorCode, toApiError } from '../errors';
import type {
  ApplyRequest,
  ApplyResult,
  AppNotification,
  Faq,
  FileItem,
  Home,
  Leaderboard,
  Lead,
  Me,
  MyWork,
  NewLeadRequest,
  Opportunity,
  OpportunityDetail,
  OpportunityKind,
  Passport,
  Project,
  ProjectTask,
  Reviews,
  Reward,
  Simulation,
  SimulationDetail,
  Skill,
  SubmitMilestoneRequest,
  SubmitSimTaskRequest,
  TaskStatus,
  Track,
} from './types';

type Request = {
  url: string;
  method?: Method;
  body?: unknown;
  params?: Record<string, string | undefined>;
};

/** What a failed call gives the screens: a message to show + the server's code. */
export type EarnApiError = {
  status: number;
  message: string;
  code: string | null;
};

/** apisauce client underneath: auth header, token refresh and error messages stay in one place. */
const apisauceBaseQuery: BaseQueryFn<Request, unknown, EarnApiError> = async ({
  url,
  method = 'GET',
  body,
  params,
}) => {
  const clean = params
    ? Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined),
      )
    : undefined;
  const res = await apiClient.any({ url, method, data: body, params: clean });
  if (res.ok) return { data: res.data ?? null };
  const error = toApiError(res);
  return {
    error: {
      status: res.status ?? 0,
      message: error.message,
      code: errorCode(error),
    },
  };
};

/** The student's message for a failed mutation / query (`unwrap()` rejects with EarnApiError). */
export function apiErrorMessage(e: unknown): string {
  if (e && typeof e === 'object' && 'message' in e) {
    const m = (e as { message?: unknown }).message;
    if (typeof m === 'string' && m) return m;
  }
  return 'Something went wrong. Please try again.';
}

const TAGS = [
  'Me',
  'Home',
  'Opportunity',
  'Application',
  'MyWork',
  'Project',
  'Simulation',
  'Lead',
  'Review',
  'Passport',
  'Skill',
  'Reward',
  'Leaderboard',
  'Notification',
] as const;

/**
 * Mentor reviews happen on the server side (in the mock: after a delay), so
 * anything that changes progress refreshes these too.
 */
const PROGRESS_TAGS = [
  'Me',
  'Home',
  'MyWork',
  'Passport',
  'Skill',
  'Reward',
  'Leaderboard',
  'Notification',
] as const;

export const earnApi = createApi({
  reducerPath: 'earnApi',
  baseQuery: apisauceBaseQuery,
  tagTypes: TAGS,
  // screens also refetch on focus (useRefetchOnFocus) and pull-to-refresh
  refetchOnMountOrArgChange: 20,
  endpoints: b => ({
    // ----- me / home -----
    getMe: b.query<Me, void>({
      query: () => ({ url: '/me' }),
      providesTags: ['Me'],
    }),
    getHome: b.query<Home, void>({
      query: () => ({ url: '/home' }),
      providesTags: ['Home'],
    }),
    getMyWork: b.query<MyWork, Track>({
      query: track => ({ url: '/my-work', params: { track } }),
      providesTags: ['MyWork'],
    }),

    // ----- opportunities -----
    getOpportunities: b.query<
      Opportunity[],
      { track?: Track; kind?: OpportunityKind; saved?: boolean }
    >({
      query: ({ track, kind, saved }) => ({
        url: '/opportunities',
        params: { track, kind, saved: saved ? 'true' : undefined },
      }),
      providesTags: ['Opportunity'],
    }),
    getOpportunity: b.query<OpportunityDetail, string>({
      query: id => ({ url: `/opportunities/${id}` }),
      providesTags: (_r, _e, id) => [{ type: 'Opportunity', id }],
    }),
    toggleSave: b.mutation<{ saved: boolean }, string>({
      query: id => ({ url: `/opportunities/${id}/save`, method: 'POST' }),
      // instant bookmark everywhere; rolled back if the call fails
      async onQueryStarted(id, { dispatch, queryFulfilled, getState }) {
        const patches = earnApi.util
          .selectInvalidatedBy(getState(), ['Opportunity', 'Home'])
          .map(({ endpointName, originalArgs }) => {
            // Home's "Open now" card is its own copy of the opportunity
            if (endpointName === 'getHome') {
              return dispatch(
                earnApi.util.updateQueryData('getHome', undefined, h => {
                  if (h.featured?.id === id)
                    h.featured.saved = !h.featured.saved;
                }),
              );
            }
            if (endpointName === 'getOpportunities') {
              return dispatch(
                earnApi.util.updateQueryData(
                  'getOpportunities',
                  originalArgs,
                  list => {
                    const o = list.find(x => x.id === id);
                    if (o) o.saved = !o.saved;
                  },
                ),
              );
            }
            if (endpointName === 'getOpportunity' && originalArgs === id) {
              return dispatch(
                earnApi.util.updateQueryData('getOpportunity', id, o => {
                  o.saved = !o.saved;
                }),
              );
            }
            return null;
          });
        try {
          await queryFulfilled;
        } catch {
          patches.forEach(p => p?.undo());
        }
      },
      invalidatesTags: ['Opportunity', 'Home'],
    }),
    apply: b.mutation<ApplyResult, { id: string } & ApplyRequest>({
      query: ({ id, ...body }) => ({
        url: `/opportunities/${id}/apply`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Opportunity', 'Application', 'Me', 'Home'],
    }),
    withdraw: b.mutation<void, string>({
      query: id => ({
        url: `/opportunities/${id}/application`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Opportunity', 'Application', 'Me', 'Home'],
    }),
    getApplications: b.query<Opportunity[], void>({
      query: () => ({ url: '/applications' }),
      providesTags: ['Application'],
    }),

    // ----- project workspace -----
    getProject: b.query<Project, string>({
      query: id => ({ url: `/projects/${id}` }),
      providesTags: ['Project'],
    }),
    setTaskStatus: b.mutation<
      Project,
      { projectId: string; taskId: string; status: TaskStatus }
    >({
      query: ({ projectId, taskId, status }) => ({
        url: `/projects/${projectId}/tasks/${taskId}`,
        method: 'PATCH',
        body: { status },
      }),
      async onQueryStarted({ projectId, taskId, status }, api) {
        const patch = api.dispatch(
          earnApi.util.updateQueryData('getProject', projectId, p => {
            const t = p.tasks.find((x: ProjectTask) => x.id === taskId);
            if (t) t.status = status;
          }),
        );
        try {
          await api.queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: ['Project', 'Home'],
    }),
    submitMilestone: b.mutation<
      Project,
      { projectId: string; milestoneId: string } & SubmitMilestoneRequest
    >({
      query: ({ projectId, milestoneId, ...body }) => ({
        url: `/projects/${projectId}/milestones/${milestoneId}/submit`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Project', ...PROGRESS_TAGS],
    }),

    // ----- simulations -----
    getSimulations: b.query<Simulation[], void>({
      query: () => ({ url: '/simulations' }),
      providesTags: ['Simulation'],
    }),
    getSimulation: b.query<SimulationDetail, string>({
      query: id => ({ url: `/simulations/${id}` }),
      providesTags: (_r, _e, id) => [{ type: 'Simulation', id }],
    }),
    startSimulation: b.mutation<SimulationDetail, string>({
      query: id => ({ url: `/simulations/${id}/start`, method: 'POST' }),
      invalidatesTags: ['Simulation', 'MyWork', 'Home'],
    }),
    submitSimTask: b.mutation<
      SimulationDetail,
      { simulationId: string; taskId: string } & SubmitSimTaskRequest
    >({
      query: ({ simulationId, taskId, ...body }) => ({
        url: `/simulations/${simulationId}/tasks/${taskId}/submit`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Simulation', ...PROGRESS_TAGS],
    }),

    // ----- sales tracker -----
    getLeads: b.query<Lead[], void>({
      query: () => ({ url: '/leads' }),
      providesTags: ['Lead'],
    }),
    addLead: b.mutation<Lead, NewLeadRequest>({
      query: body => ({ url: '/leads', method: 'POST', body }),
      invalidatesTags: ['Lead'],
    }),
    advanceLead: b.mutation<Lead, string>({
      query: id => ({ url: `/leads/${id}/advance`, method: 'POST' }),
      invalidatesTags: ['Lead', ...PROGRESS_TAGS],
    }),
    loseLead: b.mutation<Lead, string>({
      query: id => ({ url: `/leads/${id}/lost`, method: 'POST' }),
      invalidatesTags: ['Lead'],
    }),

    // ----- reviews -----
    getReviews: b.query<Reviews, void>({
      query: () => ({ url: '/reviews' }),
      providesTags: ['Review'],
    }),
    toggleActionItem: b.mutation<Reviews, string>({
      query: id => ({
        url: `/reviews/action-items/${id}/toggle`,
        method: 'POST',
      }),
      async onQueryStarted(id, api) {
        const patch = api.dispatch(
          earnApi.util.updateQueryData('getReviews', undefined, r => {
            const a = r.last.actionItems.find(x => x.id === id);
            if (a) a.done = !a.done;
          }),
        );
        try {
          await api.queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: ['Review'],
    }),
    acknowledgeReview: b.mutation<Reviews, void>({
      query: () => ({ url: '/reviews/acknowledge', method: 'POST' }),
      invalidatesTags: ['Review', 'Me'],
    }),
    shareBlocker: b.mutation<void, string>({
      query: text => ({
        url: '/reviews/blockers',
        method: 'POST',
        body: { text },
      }),
    }),

    // ----- growth -----
    getPassport: b.query<Passport, void>({
      query: () => ({ url: '/passport' }),
      providesTags: ['Passport'],
    }),
    getSkills: b.query<Skill[], void>({
      query: () => ({ url: '/skills' }),
      providesTags: ['Skill'],
    }),
    getRewards: b.query<Reward[], void>({
      query: () => ({ url: '/rewards' }),
      providesTags: ['Reward'],
    }),
    getLeaderboard: b.query<Leaderboard, void>({
      query: () => ({ url: '/leaderboard' }),
      providesTags: ['Leaderboard'],
    }),
    getNotifications: b.query<AppNotification[], void>({
      query: () => ({ url: '/notifications' }),
      providesTags: ['Notification'],
    }),
    markNotificationsRead: b.mutation<void, void>({
      query: () => ({ url: '/notifications/read-all', method: 'POST' }),
      invalidatesTags: ['Me'],
    }),
    getFaq: b.query<Faq[], Track>({
      query: track => ({ url: '/faq', params: { track } }),
    }),

    // ----- files -----
    upload: b.mutation<FileItem, { name: string }>({
      query: body => ({ url: '/uploads', method: 'POST', body }),
    }),

    /** Mock only: back to the sample data. */
    resetDemo: b.mutation<void, void>({
      query: () => ({ url: '/mock/reset', method: 'POST' }),
      invalidatesTags: [...TAGS],
    }),
  }),
});

export const {
  useGetMeQuery,
  useGetHomeQuery,
  useGetMyWorkQuery,
  useGetOpportunitiesQuery,
  useGetOpportunityQuery,
  useToggleSaveMutation,
  useApplyMutation,
  useWithdrawMutation,
  useGetApplicationsQuery,
  useGetProjectQuery,
  useSetTaskStatusMutation,
  useSubmitMilestoneMutation,
  useGetSimulationsQuery,
  useGetSimulationQuery,
  useStartSimulationMutation,
  useSubmitSimTaskMutation,
  useGetLeadsQuery,
  useAddLeadMutation,
  useAdvanceLeadMutation,
  useLoseLeadMutation,
  useGetReviewsQuery,
  useToggleActionItemMutation,
  useAcknowledgeReviewMutation,
  useShareBlockerMutation,
  useGetPassportQuery,
  useGetSkillsQuery,
  useGetRewardsQuery,
  useGetLeaderboardQuery,
  useGetNotificationsQuery,
  useMarkNotificationsReadMutation,
  useGetFaqQuery,
  useUploadMutation,
  useResetDemoMutation,
} = earnApi;
