import { act, renderHook } from '@testing-library/react-native';
import { usePullToRefresh } from '../usePullToRefresh';

function deferred() {
  let resolve!: () => void;
  let reject!: (err: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('usePullToRefresh', () => {
  it('starts idle and toggles refreshing only for user-triggered refresh', async () => {
    const d = deferred();
    const refetch = jest.fn(() => d.promise);

    const { result } = await renderHook(() => usePullToRefresh(refetch));
    expect(result.current.refreshing).toBe(false);

    let pending!: Promise<void>;
    await act(async () => {
      pending = result.current.onRefresh();
    });
    expect(refetch).toHaveBeenCalledTimes(1);
    expect(result.current.refreshing).toBe(true);

    // Overlapping pull-to-refresh while in flight is ignored.
    await act(async () => {
      await result.current.onRefresh();
    });
    expect(refetch).toHaveBeenCalledTimes(1);

    await act(async () => {
      d.resolve();
      await pending;
    });
    expect(result.current.refreshing).toBe(false);
  });

  it('clears refreshing when refresh rejects or throws', async () => {
    const failing = jest.fn(() => Promise.reject(new Error('network')));
    const { result, rerender } = await renderHook(
      ({ fn }: { fn: () => unknown }) => usePullToRefresh(fn),
      { initialProps: { fn: failing } },
    );

    await act(async () => {
      await result.current.onRefresh();
    });
    expect(result.current.refreshing).toBe(false);

    const throwing = jest.fn(() => {
      throw new Error('not started');
    });
    await rerender({ fn: throwing });

    await act(async () => {
      await result.current.onRefresh();
    });
    expect(result.current.refreshing).toBe(false);
  });

  it('does not update state after unmount', async () => {
    const d = deferred();
    const refetch = jest.fn(() => d.promise);
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const { result, unmount } = await renderHook(() =>
      usePullToRefresh(refetch),
    );

    let pending!: Promise<void>;
    await act(async () => {
      pending = result.current.onRefresh();
    });
    await unmount();

    await act(async () => {
      d.resolve();
      await pending;
    });

    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });
});
