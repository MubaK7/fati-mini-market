(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./ledger.js'));
  } else {
    root.FatiAuth = factory(root.FatiLedger);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Ledger) {
  'use strict';

  var SESSION_KEY = 'fati_mini_market_unlocked_v1';

  // Pure-JS SHA-256 so hashing works identically on https://, localhost, and file://
  function sha256Hex(ascii) {
    var rightRotate = function (value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    };

    var mathPow = Math.pow;
    var maxWord = mathPow(2, 32);
    var i, j;
    var result = '';

    var words = [];
    var utf8 = unescape(encodeURIComponent(ascii));
    var asciiBitLength = utf8.length * 8;

    var hash = [];
    var k = [];
    var primeCounter = 0;

    var isComposite = {};
    for (var candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (i = 0; i < 313; i += candidate) {
          isComposite[i] = candidate;
        }
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    utf8 += '\x80';
    while ((utf8.length % 64) - 56) utf8 += '\x00';
    for (i = 0; i < utf8.length; i++) {
      j = utf8.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (j = 0; j < words.length;) {
      var w = words.slice(j, (j += 16));
      var oldHash = hash.slice(0);
      hash = hash.slice(0, 8);

      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2];
        var a = hash[0], e = hash[4];
        var temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        var temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

        hash = [(temp1 + temp2) | 0].concat(hash);
        hash[4] = (hash[4] + temp1) | 0;
      }

      for (i = 0; i < 8; i++) {
        hash[i] = (hash[i] + oldHash[i]) | 0;
      }
    }

    for (i = 0; i < 8; i++) {
      for (j = 3; j + 1; j--) {
        var b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? 0 : '') + b.toString(16);
      }
    }
    return result;
  }

  function generateSalt() {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      var arr = new Uint8Array(16);
      crypto.getRandomValues(arr);
      var out = '';
      for (var i = 0; i < arr.length; i++) {
        out += arr[i].toString(16).padStart(2, '0');
      }
      return out;
    }
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  function hashPassword(password, salt) {
    return sha256Hex(String(salt) + ':' + String(password));
  }

  function normalizeUsername(val) {
    return String(val == null ? '' : val)
      .trim()
      .replace(/\s+/g, '')
      .toLowerCase();
  }

  function createEmptyAccounts() {
    return { version: 2, users: [] };
  }

  function validateRegistrationFields(input) {
    var fullName = Ledger.cleanLabel(input && input.fullName);
    var shopName = Ledger.cleanLabel(input && input.shopName);
    var usernameDisplay = Ledger.cleanLabel(input && input.username);
    var usernameNorm = normalizeUsername(usernameDisplay);
    var password = String((input && input.password) || '');
    var confirmPassword = String((input && input.confirmPassword) || '');

    if (!fullName) {
      return { ok: false, error: 'Please enter your name.' };
    }
    if (!shopName) {
      return { ok: false, error: 'Please enter a shop name.' };
    }
    if (!usernameNorm || usernameNorm.length < 3) {
      return { ok: false, error: 'Please enter a phone number or username (at least 3 characters).' };
    }
    if (password.length < 4) {
      return { ok: false, error: 'Password or PIN must be at least 4 characters.' };
    }
    if (password !== confirmPassword) {
      return { ok: false, error: 'Passwords do not match. Please type the same password twice.' };
    }

    return {
      ok: true,
      fullName: fullName,
      shopName: shopName,
      usernameDisplay: usernameDisplay,
      usernameNorm: usernameNorm,
      password: password
    };
  }

  function registerUser(accounts, input) {
    var base = accounts && Array.isArray(accounts.users) ? Ledger.clone(accounts) : createEmptyAccounts();
    var check = validateRegistrationFields(input);
    if (!check.ok) return check;

    for (var i = 0; i < base.users.length; i++) {
      if (base.users[i].usernameNorm === check.usernameNorm) {
        return { ok: false, error: 'An account with this phone number or username already exists. Please log in instead.' };
      }
    }

    var salt = generateSalt();
    var user = {
      id: (input && input.id) || Ledger.createId('user'),
      fullName: check.fullName,
      shopName: check.shopName,
      usernameDisplay: check.usernameDisplay,
      usernameNorm: check.usernameNorm,
      salt: salt,
      passwordHash: hashPassword(check.password, salt),
      createdAt: new Date().toISOString()
    };
    base.users.push(user);

    return { ok: true, accounts: base, user: user };
  }

  function verifyUserLogin(accounts, input) {
    var list = (accounts && accounts.users) || [];
    if (list.length === 0) {
      return { ok: false, error: 'No account is registered on this device yet.' };
    }
    var usernameNorm = normalizeUsername(input && input.username);
    var password = String((input && input.password) || '');
    if (!usernameNorm || !password) {
      return { ok: false, error: 'Please enter your phone/username and password.' };
    }

    var matchedUser = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].usernameNorm === usernameNorm) {
        matchedUser = list[i];
        break;
      }
    }
    if (!matchedUser) {
      return { ok: false, error: 'Wrong phone/username or password. Please try again.' };
    }
    var computed = hashPassword(password, matchedUser.salt);
    if (computed !== matchedUser.passwordHash) {
      return { ok: false, error: 'Wrong phone/username or password. Please try again.' };
    }
    return { ok: true, user: matchedUser };
  }

  function changeUserPassword(accounts, userId, input) {
    var base = accounts && Array.isArray(accounts.users) ? Ledger.clone(accounts) : createEmptyAccounts();
    var user = null;
    for (var i = 0; i < base.users.length; i++) {
      if (base.users[i].id === userId) {
        user = base.users[i];
        break;
      }
    }
    if (!user) {
      return { ok: false, error: 'Account not found.' };
    }
    var currentPassword = String((input && input.currentPassword) || '');
    var newPassword = String((input && input.newPassword) || '');
    var confirmPassword = String((input && input.confirmPassword) || '');

    if (hashPassword(currentPassword, user.salt) !== user.passwordHash) {
      return { ok: false, error: 'Current password is wrong.' };
    }
    if (newPassword.length < 4) {
      return { ok: false, error: 'New password or PIN must be at least 4 characters.' };
    }
    if (newPassword !== confirmPassword) {
      return { ok: false, error: 'New passwords do not match.' };
    }

    var newSalt = generateSalt();
    user.salt = newSalt;
    user.passwordHash = hashPassword(newPassword, newSalt);
    user.updatedAt = new Date().toISOString();
    return { ok: true, accounts: base, user: user };
  }

  function findUserByUsername(accounts, username) {
    var norm = normalizeUsername(username);
    var list = (accounts && accounts.users) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].usernameNorm === norm) return list[i];
    }
    return null;
  }

  function findUserById(accounts, userId) {
    var list = (accounts && accounts.users) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === userId) return list[i];
    }
    return null;
  }

  function removeUser(accounts, userId) {
    var base = accounts && Array.isArray(accounts.users) ? Ledger.clone(accounts) : createEmptyAccounts();
    base.users = base.users.filter(function (u) { return u.id !== userId; });
    return base;
  }

  function getSessionUserId() {
    try {
      return sessionStorage.getItem(SESSION_KEY) || null;
    } catch (e) {
      return null;
    }
  }

  function setSessionUserId(userId) {
    try {
      if (userId) {
        sessionStorage.setItem(SESSION_KEY, userId);
      } else {
        sessionStorage.removeItem(SESSION_KEY);
      }
    } catch (e) {
      // ignore if sessionStorage unavailable
    }
  }

  // Backward-compatible single-state helpers
  function hasOwnerAccount(state) {
    return Boolean(state && state.auth && state.auth.owner && state.auth.owner.passwordHash);
  }

  function registerOwner(state, input) {
    var reg = registerUser(createEmptyAccounts(), input);
    if (!reg.ok) return reg;
    var next = Ledger.clone(state);
    next.settings.shopName = reg.user.shopName;
    next.auth = { owner: reg.user };
    return { ok: true, state: next, owner: reg.user };
  }

  function verifyLogin(state, input) {
    if (!hasOwnerAccount(state)) {
      return { ok: false, error: 'No account is registered on this device yet.' };
    }
    var res = verifyUserLogin({ users: [state.auth.owner] }, input);
    if (!res.ok) return res;
    return { ok: true, owner: res.user };
  }

  function changePassword(state, input) {
    if (!hasOwnerAccount(state)) {
      return { ok: false, error: 'No account is registered yet.' };
    }
    var res = changeUserPassword({ users: [state.auth.owner] }, state.auth.owner.id, input);
    if (!res.ok) return res;
    var next = Ledger.clone(state);
    next.auth.owner = res.user;
    return { ok: true, state: next };
  }

  return {
    sha256Hex: sha256Hex,
    normalizeUsername: normalizeUsername,
    createEmptyAccounts: createEmptyAccounts,
    registerUser: registerUser,
    verifyUserLogin: verifyUserLogin,
    changeUserPassword: changeUserPassword,
    findUserByUsername: findUserByUsername,
    findUserById: findUserById,
    removeUser: removeUser,
    getSessionUserId: getSessionUserId,
    setSessionUserId: setSessionUserId,
    hasOwnerAccount: hasOwnerAccount,
    registerOwner: registerOwner,
    verifyLogin: verifyLogin,
    changePassword: changePassword
  };
});
