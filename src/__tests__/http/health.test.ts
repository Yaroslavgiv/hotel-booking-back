import { checkReadiness } from '../../http/health';

describe('health readiness', () => {
  it('is not ready before database initialization', async () => {
    const database = {
      isInitialized: false,
      query: jest.fn(),
    };

    await expect(checkReadiness(database)).resolves.toEqual({
      ready: false,
      status: 'not_ready',
    });
    expect(database.query).not.toHaveBeenCalled();
  });

  it('is ready when the database responds', async () => {
    const database = {
      isInitialized: true,
      query: jest.fn().mockResolvedValue([{ result: 1 }]),
    };

    await expect(checkReadiness(database)).resolves.toEqual({
      ready: true,
      status: 'ready',
    });
    expect(database.query).toHaveBeenCalledWith('SELECT 1');
  });

  it('is not ready when the database probe fails', async () => {
    const database = {
      isInitialized: true,
      query: jest.fn().mockRejectedValue(new Error('connection lost')),
    };

    await expect(checkReadiness(database)).resolves.toEqual({
      ready: false,
      status: 'not_ready',
    });
  });
});
