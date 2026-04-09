// Самостійна робота
// Тема: Метапрограмування в TypeScript через систему типів

// ------------------------------
// 1) Conditional Types: IsString
// ------------------------------

export type IsString<T> = T extends string ? true : false;

// Якщо тип переданий як union, conditional type є розподільним.
// Тому string | number перевіряється окремо як string та number,
// і результатом стає union: true | false.
export type IsExactlyString<T> = [T] extends [string]
  ? [string] extends [T]
    ? true
    : false
  : false;

export type Ex1A = IsString<string>; // true
export type Ex1B = IsString<number>; // false
export type Ex1C = IsString<string | number>; // true | false
export type Ex1D = IsExactlyString<string>; // true
export type Ex1E = IsExactlyString<string | number>; // false

const isStringExample1: Ex1A = true;
const isStringExample2: Ex1B = false;
const isExactlyStringExample: Ex1D = true;

// const wrongIsString: Ex1A = false; // очікувана помилка

// ----------------------------------------
// 2) Conditional + Union: OnlyNumbers<T>
// ----------------------------------------

export type OnlyNumbers<T> = T extends number ? T : never;
export type OnlyType<T, U> = T extends U ? T : never;

export type Ex2A = OnlyNumbers<string | number | boolean>; // number
export type Ex2B = OnlyNumbers<number | number[]>; // number
export type Ex2C = OnlyType<string | number | boolean, boolean>; // boolean
export type Ex2D = OnlyType<string | number | boolean, string | boolean>; // string | boolean

const onlyNumberValue: Ex2A = 42;
const onlyBooleanValue: Ex2C = true;

// const wrongOnlyNumber: Ex2B = [1, 2, 3]; // очікувана помилка

// -----------------------------------
// 3) infer: UnwrapPromise / Deep
// -----------------------------------

export type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;
export type UnwrapPromiseDeep<T> = T extends Promise<infer U> ? UnwrapPromiseDeep<U> : T;

export type Ex3A = UnwrapPromise<Promise<number>>; // number
export type Ex3B = UnwrapPromise<string>; // string
export type Ex3C = UnwrapPromiseDeep<Promise<Promise<string>>>; // string

const unwrapPromiseValue1: Ex3A = 100;
const unwrapPromiseValue2: Ex3B = 'text';
const unwrapPromiseValue3: Ex3C = 'deep';

// -----------------------------------
// 4) infer: ElementType / Deep
// -----------------------------------

export type User = {
  id: number;
  name: string;
  email: string;
};

export type ElementType<T> = T extends Array<infer U> ? U : T;
export type ElementTypeDeep<T> = T extends Array<infer U> ? ElementTypeDeep<U> : T;

export type Ex4A = ElementType<User[]>; // User
export type Ex4B = ElementType<number>; // number
export type Ex4C = ElementTypeDeep<number[][]>; // number
export type Ex4D = ElementTypeDeep<User[][][]>; // User

const elementUser: Ex4A = { id: 1, name: 'Ivan', email: 'ivan@example.com' };
const elementNumber: Ex4B = 5;
const deepNumber: Ex4C = 7;

// -----------------------------------
// 5) Mapped Types: Patch / ReadonlyPatch
// -----------------------------------

export type Patch<T> = {
  [K in keyof T]?: T[K];
};

export type ReadonlyPatch<T> = {
  readonly [K in keyof T]?: T[K];
};

export type UserPatch = Patch<User>;
export type UserReadonlyPatch = ReadonlyPatch<User>;

const patch1: UserPatch = {};
const patch2: UserPatch = { name: 'Ivan' };
const patch3: UserPatch = { email: 'a@b.com' };
const readonlyPatch: UserReadonlyPatch = { name: 'Readonly Name' };

// readonlyPatch.name = 'New'; // очікувана помилка

// -----------------------------------
// 6) PatchWithoutId / PatchWithout<T, K>
// -----------------------------------

export type PatchWithoutId<T> = {
  [K in Exclude<keyof T, 'id'>]?: T[K];
};

export type PatchWithout<T, K extends keyof T> = {
  [P in Exclude<keyof T, K>]?: T[P];
};

export type UserPatchWithoutId = PatchWithoutId<User>;
export type UserPatchOnlyName = PatchWithout<User, 'id' | 'email'>;

const patchWithoutId1: UserPatchWithoutId = { name: 'Ivan' };
const patchWithoutId2: UserPatchWithoutId = { email: 'test@example.com' };
const patchOnlyName: UserPatchOnlyName = { name: 'Only Name' };

// const wrongPatchWithId: UserPatchWithoutId = { id: 1 }; // очікувана помилка
// const wrongPatchOnlyName: UserPatchOnlyName = { email: 'x@y.com' }; // очікувана помилка

// -----------------------------------------------------
// 7) Типобезпечний API-контракт: endpoint map + callApi
// -----------------------------------------------------

export type Api = {
  'GET /users/:id': {
    params: { id: number };
    response: User;
  };
  'POST /users': {
    body: { name: string; email: string };
    response: User;
  };
};

export type EndpointKey = keyof Api;

export type ResponseOf<E extends EndpointKey> = Api[E]['response'];

export type RequestOf<E extends EndpointKey> =
  Api[E] extends { params: infer P; body: infer B }
    ? { params: P; body: B }
    : Api[E] extends { params: infer P }
      ? { params: P }
      : Api[E] extends { body: infer B }
        ? { body: B }
        : never;

const demoUser: ResponseOf<'GET /users/:id'> = {
  id: 1,
  name: 'Petro',
  email: 'petro@example.com'
};

const getRequest: RequestOf<'GET /users/:id'> = {
  params: { id: 10 }
};

const postRequest: RequestOf<'POST /users'> = {
  body: { name: 'Olena', email: 'olena@example.com' }
};

export async function callApi<E extends EndpointKey>(
  endpoint: E,
  request: RequestOf<E>
): Promise<ResponseOf<E>> {
  if (endpoint === 'GET /users/:id') {
    const req = request as RequestOf<'GET /users/:id'>;
    const response: ResponseOf<'GET /users/:id'> = {
      id: req.params.id,
      name: 'Loaded User',
      email: 'loaded@example.com'
    };

    return response as ResponseOf<E>;
  }

  if (endpoint === 'POST /users') {
    const req = request as RequestOf<'POST /users'>;
    const response: ResponseOf<'POST /users'> = {
      id: 999,
      name: req.body.name,
      email: req.body.email
    };

    return response as ResponseOf<E>;
  }

  throw new Error(`Unsupported endpoint: ${String(endpoint)}`);
}

// Неправильні виклики спеціально залишені в коментарях.
// callApi('GET /users/:id', { body: { name: 'X', email: 'x@y.com' } }); // помилка
// callApi('POST /users', { body: { name: 'X' } }); // помилка

export async function runApiDemo(): Promise<void> {
  const userFromGet = await callApi('GET /users/:id', { params: { id: 5 } });
  console.log('GET result:', userFromGet);

  const userFromPost = await callApi('POST /users', {
    body: { name: 'Maria', email: 'maria@example.com' }
  });
  console.log('POST result:', userFromPost);
}

export function runRuntimeExamples(): void {
  console.log('--- Type-level homework runtime demo ---');
  console.log('isStringExample1:', isStringExample1);
  console.log('isStringExample2:', isStringExample2);
  console.log('isExactlyStringExample:', isExactlyStringExample);
  console.log('onlyNumberValue:', onlyNumberValue);
  console.log('onlyBooleanValue:', onlyBooleanValue);
  console.log('unwrapPromiseValue1:', unwrapPromiseValue1);
  console.log('unwrapPromiseValue2:', unwrapPromiseValue2);
  console.log('unwrapPromiseValue3:', unwrapPromiseValue3);
  console.log('elementUser:', elementUser);
  console.log('elementNumber:', elementNumber);
  console.log('deepNumber:', deepNumber);
  console.log('patch1:', patch1);
  console.log('patch2:', patch2);
  console.log('patch3:', patch3);
  console.log('readonlyPatch:', readonlyPatch);
  console.log('patchWithoutId1:', patchWithoutId1);
  console.log('patchWithoutId2:', patchWithoutId2);
  console.log('patchOnlyName:', patchOnlyName);
  console.log('demoUser:', demoUser);
  console.log('getRequest:', getRequest);
  console.log('postRequest:', postRequest);
}
