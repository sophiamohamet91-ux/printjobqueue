
class PrintJob {
    constructor(id, studentName, documentName, pages) {
        this.id = id;
        this.studentName = studentName;
        this.documentName = documentName;
        this.pages = pages;
    }
}

class CircularArrayQueue {

    constructor() {
        this.capacity = 4;
        this.queue = new Array(this.capacity);
        this.front = 0;
        this.count = 0;
    }

    size() {
        return this.count;
    }

    isEmpty() {
        return this.count === 0;
    }

    isFull() {
        return this.count === this.capacity;
    }

    rearIndex() {
        if (this.isEmpty()) return -1;
        return (this.front + this.count - 1) % this.capacity;
    }

    enqueue(job) {
        if (this.isFull()) {
            this.expandCapacity();
        }

        const rear = (this.front + this.count) % this.capacity;
        this.queue[rear] = job;
        this.count++;
    }

    dequeue() {
        if (this.isEmpty()) {
            return null;
        }

        const removed = this.queue[this.front];

        this.queue[this.front] = undefined;
        this.front = (this.front + 1) % this.capacity;
        this.count--;

        if (this.isEmpty()) {
            this.front = 0;
        }

        return removed;
    }

    expandCapacity() {
        const newCapacity = this.capacity * 2;
        const newQueue = new Array(newCapacity);

        for (let i = 0; i < this.count; i++) {
            newQueue[i] =
                this.queue[(this.front + i) % this.capacity];
        }

        this.queue = newQueue;
        this.capacity = newCapacity;
        this.front = 0;
    }

    displayAll() {
        const jobs = [];

        for (let i = 0; i < this.count; i++) {
            jobs.push(
                this.queue[(this.front + i) % this.capacity]
            );
        }

        return jobs;
    }
}

// ======================================
// APPLICATION
// ======================================

let printQueue = new CircularArrayQueue();
let nextJobNumber = 101;

const $ = id => document.getElementById(id);

function log(message) {
    const item = document.createElement("li");
    item.textContent = message;
    $("history").prepend(item);
}

function updateDisplay() {

    $("queueSize").textContent = printQueue.size();
    $("capacity").textContent = printQueue.capacity;

    $("frontIndex").textContent =
        printQueue.isEmpty() ? "—" : printQueue.front;

    $("rearIndex").textContent =
        printQueue.isEmpty() ? "—" : printQueue.rearIndex();

    $("emptyStatus").textContent =
        "isEmpty() = " + printQueue.isEmpty();

    $("fullStatus").textContent =
        "isFull() = " + printQueue.isFull();

    const jobs = printQueue.displayAll();

    const tbody = $("jobTable");
    tbody.innerHTML = "";

    if (jobs.length === 0) {
        tbody.innerHTML =
            '<tr><td colspan="4">No jobs waiting</td></tr>';
    }

    jobs.forEach(job => {
        const row = document.createElement("tr");

        [job.id, job.studentName,
            job.documentName, job.pages].forEach(value => {

            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        tbody.appendChild(row);
    });

    const slots = $("arraySlots");
    slots.innerHTML = "";

    for (let i = 0; i < printQueue.capacity; i++) {

        const slot = document.createElement("div");
        slot.className = "slot";

        const job = printQueue.queue[i];

        let position = "";

        if (!printQueue.isEmpty() && i === printQueue.front) {
            position += " F";
        }

        if (!printQueue.isEmpty() && i === printQueue.rearIndex()) {
            position += " R";
        }

        slot.innerHTML =
            "Index " + i +
            "<strong>" +
            (job ? job.id : "Empty") +
            "</strong>" +
            position;

        slots.appendChild(slot);
    }
}

function showMessage(message) {
    $("message").textContent = message;
}

function addJob(name, document, pages) {

    if (!name.trim() || !document.trim() ||
        !Number.isInteger(Number(pages)) ||
        Number(pages) <= 0) {

        showMessage("Please enter valid job information.");
        return;
    }

    const job = new PrintJob(
        "J" + nextJobNumber++,
        name.trim(),
        document.trim(),
        Number(pages)
    );

    const oldCapacity = printQueue.capacity;

    printQueue.enqueue(job);

    if (oldCapacity !== printQueue.capacity) {
        log("Capacity expanded from " + oldCapacity +
            " to " + printQueue.capacity);
    }

    log("Enqueued " + job.id);
    showMessage(job.id + " added successfully.");

    updateDisplay();
}

// ======================================
// FORM
// ======================================

$("jobForm").addEventListener("submit", function(event) {
    event.preventDefault();

    addJob(
        $("studentName").value,
        $("documentName").value,
        $("pages").value
    );

    $("jobForm").reset();
});

$("clearForm").addEventListener("click", function() {
    $("jobForm").reset();
});

$("dequeue").addEventListener("click", function() {

    const job = printQueue.dequeue();

    if (job === null) {
        showMessage("Queue is empty. No job to print.");
        log("Dequeue attempted on empty queue.");
        return;
    }

    showMessage("Printed: " + job.id);
    log("Dequeued " + job.id);

    updateDisplay();
});

// ======================================
// QUEUE OPERATIONS
// ======================================

$("displayAll").addEventListener("click", function() {

    const jobs = printQueue.displayAll();

    showMessage(
        jobs.length
            ? "FIFO: " + jobs.map(j => j.id).join(" → ")
            : "No jobs waiting."
    );

    log("displayAll() called");
});

$("sizeButton").addEventListener("click", function() {
    showMessage("Current size: " + printQueue.size());
});

$("emptyButton").addEventListener("click", function() {
    showMessage("isEmpty() = " + printQueue.isEmpty());
});

$("fullButton").addEventListener("click", function() {
    showMessage("isFull() = " + printQueue.isFull());
});

$("expandCapacity").addEventListener("click", function() {

    const oldCapacity = printQueue.capacity;

    printQueue.expandCapacity();

    log("Capacity expanded from " +
        oldCapacity + " to " + printQueue.capacity);

    showMessage("Capacity expanded successfully.");

    updateDisplay();
});

// ======================================
// TEST SCENARIOS
// ======================================

function createSample(number) {

    return new PrintJob(
        "J" + number,
        "Student " + number,
        "Document" + number + ".docx",
        5
    );
}

$("addSample").addEventListener("click", function() {

    const number = nextJobNumber;

    addJob(
        "Student " + number,
        "Document" + number + ".docx",
        5
    );
});

$("loadWrapped").addEventListener("click", function() {

    printQueue = new CircularArrayQueue();

    for (let i = 101; i <= 104; i++) {
        printQueue.enqueue(createSample(i));
    }

    printQueue.dequeue();
    printQueue.dequeue();

    printQueue.enqueue(createSample(105));
    printQueue.enqueue(createSample(106));

    nextJobNumber = 107;

    log("Wrapped full queue loaded.");
    showMessage("Queue wrapped: Front 2, Rear 1, Size 4.");

    updateDisplay();
});

$("reset").addEventListener("click", function() {

    printQueue = new CircularArrayQueue();
    nextJobNumber = 101;

    $("history").innerHTML = "";

    log("Queue reset.");
    showMessage("Demo reset successfully.");

    updateDisplay();
});

// INITIAL DISPLAY

$("jobId").value = "J" + nextJobNumber;

updateDisplay();