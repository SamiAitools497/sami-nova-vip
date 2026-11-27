-- TEMPLATE ONLY: assumes users(role,status) and SQLite. Verify actual backend schema first.
-- Owner excluded; disabled members retain seats. Rejected members free seats.
BEGIN IMMEDIATE;
CREATE TRIGGER IF NOT EXISTS nova_family_limit_insert BEFORE INSERT ON users
WHEN NEW.role='member' AND NEW.status IN ('approved','disabled')
 AND (SELECT count(*) FROM users WHERE role='member' AND status IN ('approved','disabled')) >= 10
BEGIN SELECT RAISE(ABORT,'Family limit: maximum 10 members'); END;
CREATE TRIGGER IF NOT EXISTS nova_family_limit_update BEFORE UPDATE OF role,status ON users
WHEN NEW.role='member' AND NEW.status IN ('approved','disabled')
 AND NOT (OLD.role IS 'member' AND (OLD.status IS 'approved' OR OLD.status IS 'disabled'))
 AND (SELECT count(*) FROM users WHERE role='member' AND status IN ('approved','disabled')) >= 10
BEGIN SELECT RAISE(ABORT,'Family limit: maximum 10 members'); END;
COMMIT;
