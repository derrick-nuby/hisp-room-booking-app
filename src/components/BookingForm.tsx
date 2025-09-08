import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";

interface Room {
  id: string;
  name: string;
  capacity: number;
  description: string;
  amenities: string[];
}

interface BookingFormProps {
  room: Room;
  selectedDate: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function BookingForm({ room, selectedDate, onClose, onSuccess }: BookingFormProps) {
  const [formData, setFormData] = useState({
    bookerName: '',
    bookerEmail: '',
    description: '',
    teammates: [''],
    expectedOccupancy: 1,
    allowOthersToJoin: false,
    startTime: '09:00',
    endTime: '10:00',
  });

  const createBooking = useMutation(api.bookings.createBooking);
  const existingBookings = useQuery(api.bookings.getBookingsForRoom, {
    roomId: room.id,
    date: selectedDate
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.bookerName.trim() || !formData.bookerEmail.trim() || !formData.description.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (formData.expectedOccupancy > room.capacity) {
      toast.error(`Expected occupancy cannot exceed room capacity of ${room.capacity}`);
      return;
    }

    const startDateTime = new Date(`${selectedDate}T${formData.startTime}:00`);
    const endDateTime = new Date(`${selectedDate}T${formData.endTime}:00`);

    if (endDateTime <= startDateTime) {
      toast.error('End time must be after start time');
      return;
    }

    try {
      await createBooking({
        roomId: room.id,
        bookerName: formData.bookerName.trim(),
        bookerEmail: formData.bookerEmail.trim(),
        description: formData.description.trim(),
        teammates: formData.teammates.filter(name => name.trim()).map(name => name.trim()),
        expectedOccupancy: formData.expectedOccupancy,
        allowOthersToJoin: formData.allowOthersToJoin,
        startTime: startDateTime.getTime(),
        endTime: endDateTime.getTime(),
      });

      toast.success('Room booked successfully!');
      onSuccess();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to book room');
    }
  };

  const addTeammate = () => {
    setFormData(prev => ({
      ...prev,
      teammates: [...prev.teammates, '']
    }));
  };

  const removeTeammate = (index: number) => {
    setFormData(prev => ({
      ...prev,
      teammates: prev.teammates.filter((_, i) => i !== index)
    }));
  };

  const updateTeammate = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      teammates: prev.teammates.map((name, i) => i === index ? value : name)
    }));
  };

  const getTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour < 20; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(timeString);
      }
    }
    return slots;
  };

  const isTimeSlotAvailable = (timeString: string) => {
    if (!existingBookings) return true;
    
    const checkTime = new Date(`${selectedDate}T${timeString}:00`).getTime();
    
    return !existingBookings.some(booking => 
      checkTime >= booking.startTime && checkTime < booking.endTime
    );
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Book {room.name}</h2>
          <p className="text-gray-600">Capacity: {room.capacity} people • {selectedDate}</p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-2xl"
        >
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Name *
            </label>
            <input
              type="text"
              value={formData.bookerName}
              onChange={(e) => setFormData(prev => ({ ...prev, bookerName: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              value={formData.bookerEmail}
              onChange={(e) => setFormData(prev => ({ ...prev, bookerEmail: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Meeting Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="What will this meeting be about?"
            required
          />
        </div>

        {/* Time Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Time
            </label>
            <select
              value={formData.startTime}
              onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {getTimeSlots().map(time => (
                <option 
                  key={time} 
                  value={time}
                  disabled={!isTimeSlotAvailable(time)}
                >
                  {time} {!isTimeSlotAvailable(time) ? '(Booked)' : ''}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Time
            </label>
            <select
              value={formData.endTime}
              onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {getTimeSlots().map(time => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Occupancy */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Expected Number of People
          </label>
          <input
            type="number"
            min="1"
            max={room.capacity}
            value={formData.expectedOccupancy}
            onChange={(e) => setFormData(prev => ({ ...prev, expectedOccupancy: parseInt(e.target.value) || 1 }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-sm text-gray-500 mt-1">Maximum capacity: {room.capacity} people</p>
        </div>

        {/* Teammates */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Team Members
          </label>
          {formData.teammates.map((teammate, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input
                type="text"
                value={teammate}
                onChange={(e) => updateTeammate(index, e.target.value)}
                placeholder="Team member name"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {formData.teammates.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeTeammate(index)}
                  className="px-3 py-2 text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addTeammate}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            + Add team member
          </button>
        </div>

        {/* Allow Others */}
        <div className="flex items-center">
          <input
            type="checkbox"
            id="allowOthers"
            checked={formData.allowOthersToJoin}
            onChange={(e) => setFormData(prev => ({ ...prev, allowOthersToJoin: e.target.checked }))}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="allowOthers" className="ml-2 text-sm text-gray-700">
            Allow others to join this meeting if there's space
          </label>
        </div>

        {/* Submit */}
        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Book Room
          </button>
        </div>
      </form>
    </div>
  );
}
