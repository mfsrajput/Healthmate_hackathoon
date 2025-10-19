import { useForm } from 'react-hook-form'

interface VitalsData {
  date: string
  bloodPressure: string
  sugar: string
  weight: string
  notes: string
}

interface VitalsFormProps {
  onSubmit: (data: VitalsData) => void
}

export default function VitalsForm({ onSubmit }: VitalsFormProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<VitalsData>()

  const onFormSubmit = (data: VitalsData) => {
    onSubmit(data)
    reset()
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Record Vitals</h2>
      
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">
            Date
          </label>
          <input
            id="date"
            type="date"
            {...register('date', { required: 'Date is required' })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.date && (
            <p className="text-red-500 text-xs mt-1">{errors.date.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bloodPressure" className="block text-sm font-medium text-gray-700 mb-1">
              Blood Pressure
            </label>
            <input
              id="bloodPressure"
              type="text"
              placeholder="120/80"
              {...register('bloodPressure', { required: 'Blood pressure is required' })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.bloodPressure && (
              <p className="text-red-500 text-xs mt-1">{errors.bloodPressure.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="sugar" className="block text-sm font-medium text-gray-700 mb-1">
              Blood Sugar (mg/dL)
            </label>
            <input
              id="sugar"
              type="number"
              placeholder="100"
              {...register('sugar', { required: 'Blood sugar is required' })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.sugar && (
              <p className="text-red-500 text-xs mt-1">{errors.sugar.message}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="weight" className="block text-sm font-medium text-gray-700 mb-1">
            Weight (kg)
          </label>
          <input
            id="weight"
            type="number"
            step="0.1"
            placeholder="70.5"
            {...register('weight', { required: 'Weight is required' })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.weight && (
            <p className="text-red-500 text-xs mt-1">{errors.weight.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
            Notes (Optional)
          </label>
          <textarea
            id="notes"
            rows={3}
            placeholder="Any additional notes..."
            {...register('notes')}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          Record Vitals
        </button>
      </form>
    </div>
  )
}
