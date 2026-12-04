/* Shared compliance suites for sys:search plugins.
 *
 * Copied from search-test.js of senecajs/seneca-search-test at commit
 * 0141f3238a0fc65a97ce7db14ce7411a627f68ad (MIT License, Copyright (c) 2021
 * lilsweetcaligula). That repository is not published to npm, and the
 * development dependency on it was an unpinned git+ssh URL. The only change
 * is that document ids come from crypto.randomUUID() instead of the uuid
 * package, and that the suites run on the Node.js test runner (node:test) with
 * node:assert/strict instead of jest: a test takes the callback as its second
 * argument, toEqual is deepEqual, and toContainEqual is assert_contains below.
 */

const { describe, it } = require('node:test')
const Assert = require('node:assert/strict')
const Crypto = require('node:crypto')
const { isDeepStrictEqual } = require('node:util')


// What jest's toContainEqual checked: list is an array, and an item of it
// is deeply equal to the expected item.
function assert_contains(list, item) {
  Assert.ok(Array.isArray(list), 'not an array: ' + JSON.stringify(list))
  Assert.ok(
    list.some((x) => isDeepStrictEqual(x, item)),
    JSON.stringify(list) + ' does not contain ' + JSON.stringify(item)
  )
}


function supports_add(args = {}) {
  const { seneca } = args
  Assert(null != seneca, 'The "seneca" argument is required')
  Assert(seneca.isSeneca, 'The "seneca" argument must be a Seneca instance')


  describe('support for adding documents to the search pool', () => {
    it('should provide the API', (t, done) => {
      seneca.test(done)

      const routes = seneca.list('sys:search,cmd:add')
      assert_contains(routes, { sys: 'search', cmd: 'add' })

      return done()
    })
  })
}


function add(args = {}) {
  const { seneca } = args
  Assert(null != seneca, 'The "seneca" argument is required')
  Assert(seneca.isSeneca, 'The "seneca" argument must be a Seneca instance')


  describe('addition of documents to the search pool', () => {
    /*
     * NOTE: We cannot reliably tell whether the addition API works or not,
     * until we test the searching API. Thus, our best bet is to ensure, that
     * the addition API completes without errors under normal circumstances.
     */
    it('completes without errors', (t, done) => {
      seneca.test(done)

      const new_id = Crypto.randomUUID()

      const new_doc = {
        id: new_id,
        lorem: 'lorem',
        ipsum: 'ipsum'
      }

      seneca.act('sys:search,cmd:add', { doc: new_doc }, function (err, out) {
        if (err) {
          return done(err)
        }

        Assert.deepEqual(out, { ok: true })


        seneca.act('sys:search,cmd:remove', { id: new_id }, function (err, out) {
          if (err) {
            return done(err)
          }

          Assert(out && out.ok)

          return done()
        })
      })
    })
  })
}


function remove(args = {}) {
  const { seneca } = args
  Assert(null != seneca, 'The "seneca" argument is required')
  Assert(seneca.isSeneca, 'The "seneca" argument must be a Seneca instance')


  describe('deletion of documents to the search pool', () => {
    /*
     * NOTE: We cannot reliably tell whether the deletion API works or not,
     * until we test the searching API. Thus, our best bet is to ensure, that
     * the deletion API completes without errors under normal circumstances.
     */
    it('completes without errors', (t, done) => {
      seneca.test(done)

      const new_id = Crypto.randomUUID()

      const new_doc = {
        id: new_id,
        lorem: 'lorem',
        ipsum: 'ipsum'
      }

      seneca.act('sys:search,cmd:add', { doc: new_doc }, function (err, out) {
        if (err) {
          return done(err)
        }

        Assert(out && out.ok)

        seneca.act('sys:search,cmd:remove', { id: new_id }, function (err, out) {
          if (err) {
            return done(err)
          }

          Assert.deepEqual(out, { ok: true })

          return done()
        })
      })
    })
  })
}


function search(args = {}) {
  const { seneca } = args
  Assert(null != seneca, 'The "seneca" argument is required')
  Assert(seneca.isSeneca, 'The "seneca" argument must be a Seneca instance')


  describe('searching for a value', () => {
    it('finds a document with a field equal to the value', (t, done) => {
      seneca.test(done)

      const new_id = Crypto.randomUUID()

      const doc = {
        id: new_id,
        lorem: 'lorem',
        ipsum: 'ipsum'
      }

      seneca.act('sys:search,cmd:add', { doc }, function (err, ins) {
        if (err) {
          return done(err)
        }

        Assert(ins && ins.ok)

        seneca.act('sys:search,cmd:search', { query: 'lorem' }, function (err, search) {
          if (err) {
            return done(err)
          }

          seneca.act('sys:search,cmd:remove', { id: new_id }, function (err, del) {
            if (err) {
              return done(err)
            }
            
            Assert.deepEqual(search, {
              ok: true,
              data: {
                hits: [
                  {
                    id: new_id,

                    doc: {
                      lorem: 'lorem',
                      ipsum: 'ipsum'
                    }
                  }
                ]
              }
            })
            
            Assert(del && del.ok)

            return done()
          })
        })
      })
    })
  })
}


function supports_search(args = {}) {
  const { seneca } = args
  Assert(null != seneca, 'The "seneca" argument is required')
  Assert(seneca.isSeneca, 'The "seneca" argument must be a Seneca instance')


  describe('support for searching', () => {
    it('should provide the API', (t, done) => {
      seneca.test(done)

      const routes = seneca.list('sys:search,cmd:search')
      assert_contains(routes, { sys: 'search', cmd: 'search' })

      return done()
    })
  })
}


function supports_remove(args = {}) {
  const { seneca } = args
  Assert(null != seneca, 'The "seneca" argument is required')
  Assert(seneca.isSeneca, 'The "seneca" argument must be a Seneca instance')


  describe('support for removal of documents from the search pool', () => {
    it('should provide the API', (t, done) => {
      seneca.test(done)

      const routes = seneca.list('sys:search,cmd:remove')
      assert_contains(routes, { sys: 'search', cmd: 'remove' })

      return done()
    })
  })
}


module.exports = {
  supports_add,
  supports_search,
  supports_remove,
  add,
  remove,
  search
}
