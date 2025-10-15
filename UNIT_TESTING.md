# Testing with Mocha + Chai + Sinon

### 1. **Flexible & Modular**
- **Mocha**: Test runner (handles test execution)
- **Chai**: Assertion library (readable assertions like `expect().to.equal()`)
- **Sinon**: Mocking library (stubs, spies, mocks)
- Each tool does one thing well

### 2. **Better Error Messages**
- Chai provides very readable assertion messages
- Sinon has detailed spy/stub information

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

## Test File Structure

### Basic Test Example
```javascript
import { expect } from 'chai';
import sinon from 'sinon';

export function add(a, b) {
  return a + b;
}

describe("add function tests", () => {
  it("should add two numbers", () => {
    expect(add(2, 2)).to.equal(4);
    expect(add(5, 3)).to.equal(8);
  });
});
```

### Mocking with Sinon
```javascript
// Create a stub that returns a specific value
const mockDao = {
  findAll: sinon.stub().resolves([{ id: 1, name: 'Test' }])
};

// Call the method
const result = await mockDao.findAll();

// Verify
expect(mockDao.findAll.calledOnce).to.be.true;
expect(result).to.have.lengthOf(1);
```

## Documentation
- [Mocha Documentation](https://mochajs.org/)
- [Chai Assertions](https://www.chaijs.com/api/bdd/)
- [Sinon Documentation](https://sinonjs.org/releases/latest/)
