import { NextFunction, Request, Response } from 'express';

type VersionHandler = (req: Request, res: Response, next: NextFunction) => void;
type VersionMappings = Record<string, VersionHandler>;

// Drop-in for the unmaintained express-routes-versioning package, which still
// calls util.isArray() and trips Node's DEP0044 warning on every route register.
export const routesVersioning = () => {
  return (args: VersionMappings, notFoundMiddleware?: VersionHandler) => {
    if (!args || typeof args !== 'object' || Array.isArray(args)) {
      throw new Error('Input has to be an object of version mappings');
    }

    return function versionedRoute(req: Request, res: Response, next: NextFunction): void {
      const version = getVersion(req);
      const keys = Object.keys(args);

      if (!version) {
        if (notFoundMiddleware) {
          notFoundMiddleware(req, res, next);
        } else {
          args[findLatestVersion(keys)](req, res, next);
        }
        return;
      }

      for (const key of keys) {
        const versionArr = version.split('.');
        let tempKey: string;
        let tempVersion: string;

        if (key[0] === '~') {
          tempKey = key.substr(1).split('.').slice(0, 2).join('.');
          versionArr[1] = versionArr[1] || '0';
          tempVersion = versionArr.slice(0, 2).join('.');
        } else if (key[0] === '^') {
          tempKey = key.substr(1).split('.').slice(0, 1).join('.');
          tempVersion = versionArr.slice(0, 1).join('.');
        } else {
          tempKey = key;
          versionArr[1] = versionArr[1] || '0';
          versionArr[2] = versionArr[2] || '0';
          tempVersion = versionArr.join('.');
        }

        if (tempKey === tempVersion) {
          args[key](req, res, next);
          return;
        }
      }

      if (notFoundMiddleware) {
        notFoundMiddleware(req, res, next);
      } else {
        args[findLatestVersion(keys)](req, res, next);
      }
    };
  };
};

const findLatestVersion = (versions: string[]): string => {
  const sorted = [...versions].sort((v1, v2) => {
    const v1Arr = v1.split('.');
    const v2Arr = v2.split('.');
    v1Arr[0] = v1Arr[0].replace('^', '').replace('~', '');
    v2Arr[0] = v2Arr[0].replace('^', '').replace('~', '');

    for (let i = 0; i < 3; i += 1) {
      if (!v1Arr[i]) {
        v1Arr[i] = '0';
      }
      if (!v2Arr[i]) {
        v2Arr[i] = '0';
      }
    }

    for (let i = 0; i < 3; i += 1) {
      const a = Number(v1Arr[i]);
      const b = Number(v2Arr[i]);
      if (Number.isNaN(b) || a > b) {
        return 1;
      }
      if (Number.isNaN(a) || a < b) {
        return -1;
      }
    }
    return 0;
  });

  return sorted[sorted.length - 1];
};

const getVersion = (req: Request): string | undefined => {
  const reqVersion = (req as Request & { version?: string }).version;
  if (!reqVersion) {
    const header = req.headers?.['accept-version'];
    return typeof header === 'string' ? header : undefined;
  }
  return String(reqVersion);
};
